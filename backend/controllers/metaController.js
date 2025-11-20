import { MetaService } from '../services/metaService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

/**
 * Controlador de metadatos
 */
export async function getSpecialties(_req, res) {
  try {
    const data = await MetaService.getSpecialties();
    return res.json(successResponse(data));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al listar especialidades:', error);
    return res.status(500).json(errorResponse('Error al listar especialidades'));
  }
}

export async function getCities(_req, res) {
  try {
    const data = await MetaService.getCities();
    return res.json(successResponse(data));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al listar ciudades:', error);
    return res.status(500).json(errorResponse('Error al listar ciudades'));
  }
}




