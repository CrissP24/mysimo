import { AuthService } from '../services/authService.js';
import { errorResponse } from '../utils/response.js';

/**
 * Middleware de autenticación
 * Verifica el token JWT y agrega el usuario al request
 */
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  
  if (!token) {
    return res.status(401).json(errorResponse('No autorizado', null, 'UNAUTHORIZED'));
  }

  try {
    const payload = AuthService.verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json(errorResponse('Token inválido', null, 'UNAUTHORIZED'));
  }
}

/**
 * Middleware para requerir roles específicos
 */
export function requireRoleOrOwner(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(errorResponse('No autorizado', null, 'UNAUTHORIZED'));
    }
    if (roles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json(errorResponse('Prohibido', null, 'FORBIDDEN'));
  };
}

/**
 * Middleware para requerir roles específicos (versión simple)
 */
export function requireRole(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(errorResponse('No autorizado', null, 'UNAUTHORIZED'));
    }
    if (roles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json(errorResponse('Prohibido', null, 'FORBIDDEN'));
  };
}

/**
 * Middleware para verificar que el usuario es dueño del doctor o es admin
 */
export async function isDoctorOwner(req, res, next) {
  if (!req.user) {
    return res.status(401).json(errorResponse('No autorizado', null, 'UNAUTHORIZED'));
  }
  if (req.user.role === 'admin') {
    return next();
  }
  const doctorId = req.params.id;
  const { DoctorService } = await import('../services/doctorService.js');
  const isOwner = await DoctorService.isOwner(doctorId, req.user.id);
  if (isOwner) {
    return next();
  }
  return res.status(403).json(errorResponse('No eres propietario de este perfil', null, 'FORBIDDEN'));
}




