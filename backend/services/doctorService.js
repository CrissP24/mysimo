import { prisma } from './prisma.js';
import { v4 as uuidv4 } from 'uuid';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors.js';
import { validateUUID } from '../utils/validation.js';

/**
 * Servicio de doctores
 */
export class DoctorService {
  /**
   * Lista doctores con filtros y paginación
   */
  static async listDoctors(filters = {}) {
    const {
      q,
      specialty,
      city,
      featured,
      insurance,
      status,
      page = 1,
      limit = 20,
    } = filters;

    const take = Math.min(Number(limit) || 20, 50);
    const skip = (Number(page) - 1) * take || 0;

    // Construir filtros WHERE
    const andConditions = [];
    if (q && q.trim()) {
      andConditions.push({ fullName: { contains: q.trim(), mode: 'insensitive' } });
    }
    if (specialty && specialty.trim()) {
      andConditions.push({ specialty: { name: { equals: specialty.trim(), mode: 'insensitive' } } });
    }
    if (city && city.trim()) {
      andConditions.push({ city: { name: { equals: city.trim(), mode: 'insensitive' } } });
    }
    
    // Manejar filtro de seguros: 'si' = tiene seguros, 'no' = no tiene seguros
    // Solo aplicar filtro si viene explícitamente 'si' o 'no'
    if (insurance === 'si') {
      // Mostrar doctores que tienen al menos un seguro (array no vacío)
      andConditions.push({ 
        NOT: { insurances: { equals: [] } }
      });
    } else if (insurance === 'no') {
      // Mostrar doctores que no tienen seguros (array vacío)
      andConditions.push({ insurances: { equals: [] } });
    } else if (insurance && insurance !== 'no' && insurance !== 'si' && insurance.trim() !== '') {
      // Si viene un nombre específico de seguro (no 'si' ni 'no')
      andConditions.push({ insurances: { has: insurance } });
    }
    // Si insurance es undefined, null, o string vacío, no aplicar filtro
    
    // Por defecto, si no se especifica status, mostrar solo activos en búsqueda pública
    // Pero si viene explícitamente, usar ese valor
    if (status) {
      andConditions.push({ status: status });
    }
    
    console.log('Filtros aplicados:', {
      q, specialty, city, insurance, status,
      condiciones: andConditions.length
    });
    
    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    // Lógica de featured: isFeatured=true o ad activa
    // Por ahora, simplificamos a solo isFeatured para evitar errores
    const featuredConditions = [{ isFeatured: true }];
    
    // Si hay condiciones en where, combinarlas con AND
    let featuredWhere;
    if (andConditions.length > 0) {
      featuredWhere = {
        AND: [
          { OR: featuredConditions },
          ...andConditions,
        ],
      };
    } else {
      featuredWhere = {
        OR: featuredConditions,
      };
    }

    // Si se solicita solo featured
    if (featured === 'true') {
      const featuredDocs = await prisma.doctor.findMany({
        where: featuredWhere,
        include: { specialty: true, city: true },
        orderBy: [{ isFeatured: 'desc' }, { ads: { _count: 'desc' } }],
        take: 8,
      });
      return {
        data: featuredDocs,
        total: featuredDocs.length,
        page: 1,
        limit: 8,
      };
    }

    // Obtener featured y otros doctores
    // Declarar variables
    let featuredDocs = [];
    let others = [];
    let total = 0;
    
    // Obtener el total primero (todos los doctores que cumplen el filtro)
    total = await prisma.doctor.count({ where });
    
    // Obtener featured (máximo 8) - solo si hay condiciones en where o si featuredWhere es válido
    try {
      featuredDocs = await prisma.doctor.findMany({
        where: featuredWhere,
        include: { specialty: true, city: true },
        orderBy: [{ isFeatured: 'desc' }],
        take: 8,
      });
    } catch (error) {
      console.error('Error obteniendo featured:', error);
      featuredDocs = [];
    }
    
    // Obtener IDs de featured para excluirlos de la lista principal
    const featuredIds = featuredDocs.map(d => d.id);
    
    // Obtener otros doctores (excluyendo featured para evitar duplicados)
    const whereOthers = featuredIds.length > 0
      ? { ...where, id: { notIn: featuredIds } }
      : where;
    
    try {
      others = await prisma.doctor.findMany({
        where: whereOthers,
        include: { specialty: true, city: true },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      console.error('Error obteniendo otros doctores:', error);
      others = [];
    }

    return {
      featured: featuredDocs,
      data: others,
      total, // Total incluye todos (featured + others)
      page: Number(page) || 1,
      limit: take,
      results: others.length, // Solo la cantidad de "others" en esta página
    };
  }

  /**
   * Obtiene un doctor por ID
   */
  static async getDoctorById(id) {
    if (!validateUUID(id)) {
      throw new ValidationError('ID de doctor inválido');
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { specialty: true, city: true },
    });

    if (!doctor) {
      throw new NotFoundError('Médico');
    }

    return doctor;
  }

  /**
   * Crea un nuevo doctor
   */
  static async createDoctor(data, userId = null) {
    // Validar que al menos viene el nombre (aceptar full_name o fullName)
    const fullName = data.full_name || data.fullName;
    if (!fullName || !fullName.trim()) {
      throw new ValidationError('El nombre completo es requerido');
    }

    let user;
    let user_id = data.user_id || data.userId;

    // Si no viene user_id, crear un usuario automáticamente
    if (!user_id) {
      // Importar bcrypt dinámicamente
      const bcrypt = (await import('bcryptjs')).default;
      
      // Generar un email temporal único
      const tempEmail = `doctor_${Date.now()}_${Math.random().toString(36).substring(7)}@temp.doctor`;
      
      // Crear usuario con rol doctor y contraseña temporal
      const passwordHash = await bcrypt.hash('TempPassword123!', 10);
      
      user = await prisma.user.create({
        data: {
          id: uuidv4(),
          name: fullName.trim(),
          email: tempEmail,
          passwordHash: passwordHash,
          role: 'doctor',
        },
      });
      
      user_id = user.id;
    } else {
      // Verificar que el usuario existe
      user = await prisma.user.findUnique({ where: { id: user_id } });
      if (!user) {
        throw new NotFoundError('Usuario');
      }

      // Verificar que no tenga ya un perfil de doctor
      const existing = await prisma.doctor.findUnique({ where: { userId: user_id } });
      if (existing) {
        throw new ValidationError('El usuario ya tiene un perfil de doctor');
      }
    }

    // Mapear campos tanto de camelCase como snake_case
    const specialtyId = data.specialty_id || data.specialtyId;
    const cityId = data.city_id || data.cityId;
    const photoUrl = data.photo_url || data.photoUrl;
    const isFeatured = data.is_featured !== undefined ? Boolean(data.is_featured) : (data.isFeatured !== undefined ? Boolean(data.isFeatured) : false);
    const socialFacebook = data.social_facebook || data.socialFacebook;
    const socialInstagram = data.social_instagram || data.socialInstagram;
    const almaMater = data.alma_mater || data.almaMater;
    
    const doctor = await prisma.doctor.create({
      data: {
        id: uuidv4(),
        userId: user_id,
        fullName: fullName.trim(),
        specialtyId: specialtyId ? Number(specialtyId) : null,
        cityId: cityId ? Number(cityId) : null,
        about: data.about || '',
        price: data.price ? Number(data.price) : null,
        insurances: Array.isArray(data.insurances) ? data.insurances : [],
        isFeatured: isFeatured,
        photoUrl: photoUrl || null,
        socialFacebook: socialFacebook || null,
        socialInstagram: socialInstagram || null,
        whatsapp: data.whatsapp || null,
        address: data.address || null,
        experience: data.experience || null,
        languages: data.languages || null,
        certifications: data.certifications || null,
        pregrado: data.pregrado || null,
        postgrado: data.postgrado || null,
        almaMater: almaMater || null,
        status: data.status || 'pending',
      },
      include: { specialty: true, city: true },
    });

    return doctor;
  }

  /**
   * Actualiza un doctor
   */
  static async updateDoctor(id, data, userId = null, userRole = null) {
    if (!validateUUID(id)) {
      throw new ValidationError('ID de doctor inválido');
    }

    // Verificar que el doctor existe
    const doctor = await prisma.doctor.findUnique({ where: { id } });
    if (!doctor) {
      throw new NotFoundError('Médico');
    }

    // Verificar permisos: admin o dueño del perfil
    if (userRole !== 'admin' && doctor.userId !== userId) {
      throw new ForbiddenError('No tienes permiso para actualizar este perfil');
    }

    // Mapear datos de snake_case a camelCase
    const updateData = {};
    if (data.full_name !== undefined || data.fullName !== undefined) updateData.fullName = data.full_name || data.fullName;
    if (data.specialty_id !== undefined || data.specialtyId !== undefined) updateData.specialtyId = (data.specialty_id || data.specialtyId) ? Number(data.specialty_id || data.specialtyId) : null;
    if (data.city_id !== undefined || data.cityId !== undefined) updateData.cityId = (data.city_id || data.cityId) ? Number(data.city_id || data.cityId) : null;
    if (data.about !== undefined) updateData.about = data.about;
    if (data.price !== undefined) updateData.price = data.price ? Number(data.price) : null;
    if (data.insurances !== undefined) updateData.insurances = Array.isArray(data.insurances) ? data.insurances : [];
    if (data.is_featured !== undefined) updateData.isFeatured = Boolean(data.is_featured);
    if (data.photo_url !== undefined || data.photoUrl !== undefined) updateData.photoUrl = data.photo_url || data.photoUrl;
    if (data.social_facebook !== undefined) updateData.socialFacebook = data.social_facebook;
    if (data.social_instagram !== undefined) updateData.socialInstagram = data.social_instagram;
    if (data.whatsapp !== undefined) updateData.whatsapp = data.whatsapp;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.experience !== undefined) updateData.experience = data.experience;
    if (data.languages !== undefined) updateData.languages = data.languages;
    if (data.certifications !== undefined) updateData.certifications = data.certifications;
    if (data.pregrado !== undefined) updateData.pregrado = data.pregrado;
    if (data.postgrado !== undefined) updateData.postgrado = data.postgrado;
    if (data.alma_mater !== undefined || data.almaMater !== undefined) updateData.almaMater = data.alma_mater || data.almaMater;
    if (data.status !== undefined) updateData.status = data.status;

    const updated = await prisma.doctor.update({
      where: { id },
      data: updateData,
      include: { specialty: true, city: true },
    });

    return updated;
  }

  /**
   * Verifica si un usuario es dueño de un doctor
   */
  static async isOwner(doctorId, userId) {
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      select: { userId: true },
    });
    return doctor && doctor.userId === userId;
  }
}



