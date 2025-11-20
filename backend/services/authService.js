import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { prisma } from './prisma.js';
import { v4 as uuidv4 } from 'uuid';
import { validateEmail, validatePassword, validateRequired, sanitizeString } from '../utils/validation.js';
import { ValidationError, ConflictError, UnauthorizedError } from '../utils/errors.js';

dotenv.config();

/**
 * Genera un token JWT para el usuario
 */
function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Servicio de autenticación
 */
export class AuthService {
  /**
   * Registra un nuevo usuario
   */
  static async register(data) {
    // Validaciones
    const required = validateRequired(['email', 'password'], data);
    if (required) {
      throw new ValidationError('Email y contraseña son requeridos', required);
    }

    const email = sanitizeString(data.email).toLowerCase();
    if (!validateEmail(email)) {
      throw new ValidationError('Email inválido');
    }

    if (!validatePassword(data.password)) {
      throw new ValidationError('La contraseña debe tener al menos 8 caracteres');
    }

    // Verificar si el email ya existe
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError('Email ya registrado');
    }

    // Hash de contraseña
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        name: data.name ? sanitizeString(data.name) : null,
        email,
        passwordHash,
        role: data.role || 'patient',
      },
    });

    // Si es doctor, crear perfil de doctor
    if (user.role === 'doctor') {
      const doctorData = {
        id: uuidv4(),
        userId: user.id,
        fullName: data.full_name || data.name || '',
        specialtyId: data.specialty_id || null,
        cityId: data.city_id || null,
        about: data.about || '',
        price: data.price ? Number(data.price) : null,
        insurances: Array.isArray(data.insurances) ? data.insurances : [],
        isFeatured: Boolean(data.is_featured) || false,
        photoUrl: data.photo_url || null,
        socialFacebook: data.social_facebook || null,
        socialInstagram: data.social_instagram || null,
        whatsapp: data.whatsapp || null,
        status: 'pending',
      };

      await prisma.doctor.create({ data: doctorData });
    }

    // Generar token
    const token = signToken(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Inicia sesión de un usuario
   */
  static async login(email, password) {
    // Validaciones
    if (!email || !password) {
      throw new ValidationError('Email y contraseña son requeridos');
    }

    const emailLower = sanitizeString(email).toLowerCase();
    if (!validateEmail(emailLower)) {
      throw new ValidationError('Email inválido');
    }

    // Buscar usuario
    const user = await prisma.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      console.log(`Usuario no encontrado: ${emailLower}`);
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Verificar contraseña
    if (!user.passwordHash) {
      console.log(`Usuario sin passwordHash: ${emailLower}`);
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      console.log(`Contraseña inválida para usuario: ${emailLower}`);
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Generar token
    const token = signToken(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }

  /**
   * Verifica un token JWT
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new UnauthorizedError('Token inválido');
    }
  }

  /**
   * Solicita recuperación de contraseña
   */
  static async requestPasswordReset(email) {
    const emailLower = sanitizeString(email).toLowerCase();
    if (!validateEmail(emailLower)) {
      throw new ValidationError('Email inválido');
    }

    const user = await prisma.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      // Por seguridad, no revelamos si el email existe
      return { message: 'Si el email existe, se enviará un código de recuperación' };
    }

    // Generar código de 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Guardar código en memoria (en producción, usar Redis o base de datos)
    // Por ahora, solo logueamos el código (en producción enviar por email/SMS)
    console.log(`Código de recuperación para ${emailLower}: ${code}`);
    
    // TODO: Enviar código por email o SMS
    // await sendResetCodeEmail(emailLower, code);

    return { message: 'Código de recuperación enviado', code: code }; // En producción, no retornar el código
  }

  /**
   * Verifica código de recuperación
   */
  static async verifyResetCode(email, code) {
    const emailLower = sanitizeString(email).toLowerCase();
    
    // TODO: Verificar código desde almacenamiento (Redis/DB)
    // Por ahora, aceptamos cualquier código de 6 dígitos para desarrollo
    if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
      throw new ValidationError('Código inválido');
    }

    // En producción, verificar código real
    return { verified: true };
  }

  /**
   * Restablece la contraseña
   */
  static async resetPassword(email, code, newPassword) {
    const emailLower = sanitizeString(email).toLowerCase();
    
    if (!validateEmail(emailLower)) {
      throw new ValidationError('Email inválido');
    }

    if (!validatePassword(newPassword)) {
      throw new ValidationError('La contraseña debe tener al menos 8 caracteres');
    }

    // Verificar código (en producción, verificar código real)
    await this.verifyResetCode(email, code);

    const user = await prisma.user.findUnique({ where: { email: emailLower } });
    if (!user) {
      throw new UnauthorizedError('Usuario no encontrado');
    }

    // Hash nueva contraseña
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Actualizar contraseña
    await prisma.user.update({
      where: { email: emailLower },
      data: { passwordHash },
    });

    return { message: 'Contraseña restablecida exitosamente' };
  }
}


