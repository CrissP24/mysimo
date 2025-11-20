import { prisma } from './prisma.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError, NotFoundError, ConflictError } from '../utils/errors.js';
import { validateEmail, validatePassword, sanitizeString } from '../utils/validation.js';

/**
 * Servicio de administración
 */
export class AdminService {
  /**
   * Obtiene estadísticas generales
   */
  static async getStats() {
    const [users, doctors, appointments, specialties] = await Promise.all([
      prisma.user.count(),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.specialty.count(),
    ]);

    return {
      users,
      doctors,
      appointments,
      specialties,
    };
  }

  /**
   * Lista usuarios con filtros y paginación
   */
  static async listUsers(filters) {
    const { role, q, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where = {};
    // Si no se especifica rol, mostrar todos (admin, doctor, patient)
    if (role) {
      where.role = role;
    }
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          doctor: {
            select: {
              id: true,
              fullName: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Obtiene un usuario por ID
   */
  static async getUserById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        doctor: true,
        appointments: {
          include: {
            doctor: {
              include: {
                specialty: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('Usuario');
    }

    return user;
  }

  /**
   * Crea un nuevo usuario
   */
  static async createUser(data) {
    const { email, password, name, role = 'patient' } = data;

    if (!email || !password) {
      throw new ValidationError('Email y contraseña son requeridos');
    }

    const emailLower = sanitizeString(email).toLowerCase();
    if (!validateEmail(emailLower)) {
      throw new ValidationError('Email inválido');
    }

    if (!validatePassword(password)) {
      throw new ValidationError('La contraseña debe tener al menos 8 caracteres');
    }

    const existing = await prisma.user.findUnique({ where: { email: emailLower } });
    if (existing) {
      throw new ConflictError('Email ya registrado');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        email: emailLower,
        passwordHash,
        name: name ? sanitizeString(name) : null,
        role,
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  /**
   * Actualiza un usuario
   */
  static async updateUser(id, data) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Usuario');
    }

    const updateData = {};
    if (data.name !== undefined) updateData.name = data.name ? sanitizeString(data.name) : null;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.email !== undefined) {
      const emailLower = sanitizeString(data.email).toLowerCase();
      if (!validateEmail(emailLower)) {
        throw new ValidationError('Email inválido');
      }
      const existing = await prisma.user.findUnique({ where: { email: emailLower } });
      if (existing && existing.id !== id) {
        throw new ConflictError('Email ya registrado');
      }
      updateData.email = emailLower;
    }
    if (data.password !== undefined) {
      if (!validatePassword(data.password)) {
        throw new ValidationError('La contraseña debe tener al menos 8 caracteres');
      }
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return updated;
  }

  /**
   * Elimina un usuario
   */
  static async deleteUser(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundError('Usuario');
    }

    // No permitir eliminar el último admin
    if (user.role === 'admin') {
      const adminCount = await prisma.user.count({ where: { role: 'admin' } });
      if (adminCount <= 1) {
        throw new ValidationError('No se puede eliminar el último administrador');
      }
    }

    await prisma.user.delete({ where: { id } });
    return true;
  }

  /**
   * Lista todas las especialidades
   */
  static async listSpecialties() {
    return await prisma.specialty.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { doctors: true },
        },
      },
    });
  }

  /**
   * Crea una nueva especialidad
   */
  static async createSpecialty(data) {
    const { name } = data;
    if (!name || !name.trim()) {
      throw new ValidationError('El nombre de la especialidad es requerido');
    }

    const nameTrimmed = sanitizeString(name).trim();
    const existing = await prisma.specialty.findUnique({ where: { name: nameTrimmed } });
    if (existing) {
      throw new ConflictError('La especialidad ya existe');
    }

    return await prisma.specialty.create({
      data: { name: nameTrimmed },
    });
  }

  /**
   * Actualiza una especialidad
   */
  static async updateSpecialty(id, data) {
    const specialty = await prisma.specialty.findUnique({ where: { id: Number(id) } });
    if (!specialty) {
      throw new NotFoundError('Especialidad');
    }

    const { name } = data;
    if (!name || !name.trim()) {
      throw new ValidationError('El nombre de la especialidad es requerido');
    }

    const nameTrimmed = sanitizeString(name).trim();
    const existing = await prisma.specialty.findUnique({ where: { name: nameTrimmed } });
    if (existing && existing.id !== Number(id)) {
      throw new ConflictError('La especialidad ya existe');
    }

    return await prisma.specialty.update({
      where: { id: Number(id) },
      data: { name: nameTrimmed },
    });
  }

  /**
   * Elimina una especialidad
   */
  static async deleteSpecialty(id) {
    const specialty = await prisma.specialty.findUnique({
      where: { id: Number(id) },
      include: { _count: { select: { doctors: true } } },
    });

    if (!specialty) {
      throw new NotFoundError('Especialidad');
    }

    if (specialty._count.doctors > 0) {
      throw new ValidationError('No se puede eliminar una especialidad que tiene médicos asociados');
    }

    await prisma.specialty.delete({ where: { id: Number(id) } });
    return true;
  }
}

