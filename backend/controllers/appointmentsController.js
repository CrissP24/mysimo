import { AppointmentService } from '../services/appointmentService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

/**
 * Controlador de citas médicas
 */
export async function createAppointment(req, res) {
  try {
    const appointment = await AppointmentService.createAppointment(req.body, req.user.id);
    return res.status(201).json(successResponse(appointment, 'Cita creada exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al crear cita:', error);
    return res.status(500).json(errorResponse('Error al crear cita'));
  }
}

export async function getMyAppointments(req, res) {
  try {
    const appointments = await AppointmentService.getMyAppointments(req.user.id, req.user.role);
    return res.json(successResponse(appointments));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al obtener citas:', error);
    return res.status(500).json(errorResponse('Error al obtener citas'));
  }
}

export async function getAppointmentById(req, res) {
  try {
    const appointment = await AppointmentService.getAppointmentById(
      req.params.id,
      req.user.id,
      req.user.role
    );
    return res.json(successResponse(appointment));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al obtener cita:', error);
    return res.status(500).json(errorResponse('Error al obtener cita'));
  }
}

export async function updateAppointmentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const appointment = await AppointmentService.updateAppointmentStatus(
      id,
      status,
      req.user.id,
      req.user.role
    );
    return res.json(successResponse(appointment, 'Estado de cita actualizado exitosamente'));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al actualizar estado de cita:', error);
    return res.status(500).json(errorResponse('Error al actualizar estado de cita'));
  }
}

export async function getAllAppointments(req, res) {
  try {
    // Solo admin puede ver todas las citas
    if (req.user.role !== 'admin') {
      return res.status(403).json(errorResponse('No autorizado'));
    }
    const appointments = await AppointmentService.getAllAppointments();
    return res.json(successResponse(appointments));
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json(errorResponse(error.message, error.errors, error.code));
    }
    console.error('Error al obtener todas las citas:', error);
    return res.status(500).json(errorResponse('Error al obtener citas'));
  }
}



