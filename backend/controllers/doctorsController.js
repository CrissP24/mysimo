import { DoctorService } from '../services/doctorService.js';
import { successResponse, errorResponse, paginatedResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

/**
 * Controlador de doctores
 */
export async function listDoctors(req, res) {
  try {
    const filters = {
      q: req.query.q,
      specialty: req.query.specialty,
      city: req.query.city,
      featured: req.query.featured,
      insurance: req.query.insurance,
      status: req.query.status,
      page: req.query.page || 1,
      limit: req.query.limit || 20,
    };

    console.log('Filtros recibidos:', filters);

    const result = await DoctorService.listDoctors(filters);

    console.log('Resultado del servicio:', {
      featuredCount: result.featured?.length || 0,
      doctorsCount: result.data?.length || 0,
      total: result.total,
    });

    // Si es solo featured, retornar formato simple
    if (filters.featured === 'true') {
      return res.json(successResponse(result.data, null, { total: result.total }));
    }

    // Retornar con featured y paginación
    return res.json(successResponse({
      featured: result.featured || [],
      doctors: result.data || [],
    }, null, {
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        results: result.results,
      },
    }));
  } catch (error) {
    console.error('Error completo al listar doctores:', error);
    console.error('Stack trace:', error.stack);
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    return res.status(500).json(errorResponse(error.message || 'Error al listar doctores'));
  }
}

export async function getDoctorById(req, res) {
  try {
    const doctor = await DoctorService.getDoctorById(req.params.id);
    return res.json(successResponse(doctor));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al obtener médico:', error);
    return res.status(500).json(errorResponse('Error al obtener médico'));
  }
}

export async function createDoctor(req, res) {
  try {
    const doctor = await DoctorService.createDoctor(req.body);
    return res.status(201).json(successResponse(doctor, 'Médico creado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al crear médico:', error);
    return res.status(500).json(errorResponse('Error al crear médico'));
  }
}

export async function updateDoctor(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;
    const userRole = req.user?.role || null;
    const doctor = await DoctorService.updateDoctor(id, req.body, userId, userRole);
    return res.json(successResponse(doctor, 'Médico actualizado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al actualizar médico:', error);
    return res.status(500).json(errorResponse('Error al actualizar médico'));
  }
}




