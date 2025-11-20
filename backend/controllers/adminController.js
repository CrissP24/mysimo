import { AdminService } from '../services/adminService.js';
import { successResponse, errorResponse, paginatedResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

/**
 * Controlador de administración
 */

// Estadísticas
export async function getStats(req, res) {
  try {
    const stats = await AdminService.getStats();
    return res.json(successResponse(stats));
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json(errorResponse('Error al obtener estadísticas'));
  }
}

// Usuarios
export async function listUsers(req, res) {
  try {
    const filters = {
      role: req.query.role,
      q: req.query.q,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    };
    const result = await AdminService.listUsers(filters);
    // Retornar en formato paginado
    return res.json(successResponse(result.data, null, {
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        results: result.data.length
      }
    }));
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return res.status(500).json(errorResponse('Error al listar usuarios'));
  }
}

export async function getUserById(req, res) {
  try {
    const user = await AdminService.getUserById(req.params.id);
    return res.json(successResponse(user));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message));
    }
    console.error('Error al obtener usuario:', error);
    return res.status(500).json(errorResponse('Error al obtener usuario'));
  }
}

export async function createUser(req, res) {
  try {
    const user = await AdminService.createUser(req.body);
    return res.status(201).json(successResponse(user, 'Usuario creado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors));
    }
    console.error('Error al crear usuario:', error);
    return res.status(500).json(errorResponse('Error al crear usuario'));
  }
}

export async function updateUser(req, res) {
  try {
    const user = await AdminService.updateUser(req.params.id, req.body);
    return res.json(successResponse(user, 'Usuario actualizado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors));
    }
    console.error('Error al actualizar usuario:', error);
    return res.status(500).json(errorResponse('Error al actualizar usuario'));
  }
}

export async function deleteUser(req, res) {
  try {
    await AdminService.deleteUser(req.params.id);
    return res.json(successResponse(null, 'Usuario eliminado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message));
    }
    console.error('Error al eliminar usuario:', error);
    return res.status(500).json(errorResponse('Error al eliminar usuario'));
  }
}

// Especialidades
export async function listSpecialties(req, res) {
  try {
    const specialties = await AdminService.listSpecialties();
    return res.json(successResponse(specialties));
  } catch (error) {
    console.error('Error al listar especialidades:', error);
    return res.status(500).json(errorResponse('Error al listar especialidades'));
  }
}

export async function createSpecialty(req, res) {
  try {
    const specialty = await AdminService.createSpecialty(req.body);
    return res.status(201).json(successResponse(specialty, 'Especialidad creada exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors));
    }
    console.error('Error al crear especialidad:', error);
    return res.status(500).json(errorResponse('Error al crear especialidad'));
  }
}

export async function updateSpecialty(req, res) {
  try {
    const specialty = await AdminService.updateSpecialty(req.params.id, req.body);
    return res.json(successResponse(specialty, 'Especialidad actualizada exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors));
    }
    console.error('Error al actualizar especialidad:', error);
    return res.status(500).json(errorResponse('Error al actualizar especialidad'));
  }
}

export async function deleteSpecialty(req, res) {
  try {
    await AdminService.deleteSpecialty(req.params.id);
    return res.json(successResponse(null, 'Especialidad eliminada exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message));
    }
    console.error('Error al eliminar especialidad:', error);
    return res.status(500).json(errorResponse('Error al eliminar especialidad'));
  }
}

