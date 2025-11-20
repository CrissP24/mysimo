import { AuthService } from '../services/authService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

/**
 * Controlador de autenticación
 */
export async function register(req, res) {
  try {
    const result = await AuthService.register(req.body);
    return res.status(201).json(successResponse(result, 'Usuario registrado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error en registro:', error);
    return res.status(500).json(errorResponse('Error en registro'));
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    
    // Validar que email y password estén presentes
    if (!email || !password) {
      return res.status(400).json(errorResponse('Email y contraseña son requeridos'));
    }
    
    const result = await AuthService.login(email, password);
    return res.json(successResponse(result, 'Inicio de sesión exitoso'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error en login:', error);
    return res.status(500).json(errorResponse('Error en login'));
  }
}

export async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json(errorResponse('Email es requerido'));
    }
    
    const result = await AuthService.requestPasswordReset(email);
    return res.json(successResponse(result, 'Código de recuperación enviado'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error en solicitud de recuperación:', error);
    return res.status(500).json(errorResponse('Error en solicitud de recuperación'));
  }
}

export async function verifyResetCode(req, res) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json(errorResponse('Email y código son requeridos'));
    }
    
    const result = await AuthService.verifyResetCode(email, code);
    return res.json(successResponse(result, 'Código verificado'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error en verificación de código:', error);
    return res.status(500).json(errorResponse('Error en verificación de código'));
  }
}

export async function resetPassword(req, res) {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json(errorResponse('Email, código y nueva contraseña son requeridos'));
    }
    
    const result = await AuthService.resetPassword(email, code, newPassword);
    return res.json(successResponse(result, 'Contraseña restablecida exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error en restablecimiento de contraseña:', error);
    return res.status(500).json(errorResponse('Error en restablecimiento de contraseña'));
  }
}



