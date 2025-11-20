import { prisma } from './prisma.js';
import { v4 as uuidv4 } from 'uuid';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors.js';
import { validateUUID } from '../utils/validation.js';

/**
 * Servicio de citas médicas
 */
export class AppointmentService {
  /**
   * Crea una nueva cita
   */
  static async createAppointment(data, patientId) {
    const required = ['doctor_id', 'date_time'];
    const missing = required.filter((field) => !data[field]);
    if (missing.length > 0) {
      throw new ValidationError(`Campos requeridos: ${missing.join(', ')}`);
    }

    if (!validateUUID(data.doctor_id)) {
      throw new ValidationError('ID de doctor inválido');
    }

    // Verificar que el doctor existe
    const doctor = await prisma.doctor.findUnique({ where: { id: data.doctor_id } });
    if (!doctor) {
      throw new NotFoundError('Médico');
    }

    // Verificar que la fecha sea futura
    const dateTime = new Date(data.date_time);
    if (isNaN(dateTime.getTime())) {
      throw new ValidationError('Fecha y hora inválidas');
    }

    if (dateTime <= new Date()) {
      throw new ValidationError('La fecha de la cita debe ser futura');
    }

    // Crear cita
    const appointment = await prisma.appointment.create({
      data: {
        id: uuidv4(),
        patientId,
        doctorId: data.doctor_id,
        dateTime,
        notes: data.notes || '',
        status: 'pending',
      },
      include: {
        doctor: {
          include: {
            specialty: true,
            city: true,
          },
        },
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return appointment;
  }

  /**
   * Obtiene las citas del usuario actual según su rol
   */
  static async getMyAppointments(userId, userRole) {
    if (userRole === 'patient') {
      return await prisma.appointment.findMany({
        where: { patientId: userId },
        include: {
          doctor: {
            include: {
              specialty: true,
              city: true,
            },
          },
        },
        orderBy: { dateTime: 'desc' },
      });
    }

    if (userRole === 'doctor') {
      // Buscar el perfil de doctor del usuario
      const doctor = await prisma.doctor.findFirst({
        where: { userId },
        select: { id: true },
      });

      if (!doctor) {
        return [];
      }

      return await prisma.appointment.findMany({
        where: { doctorId: doctor.id },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { dateTime: 'desc' },
      });
    }

    // Admin: ver todas las citas
    if (userRole === 'admin') {
      return await prisma.appointment.findMany({
        include: {
          doctor: {
            include: {
              specialty: true,
              city: true,
            },
          },
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { dateTime: 'desc' },
      });
    }

    return [];
  }

  /**
   * Obtiene una cita por ID
   */
  static async getAppointmentById(id, userId, userRole) {
    if (!validateUUID(id)) {
      throw new ValidationError('ID de cita inválido');
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: {
          include: {
            specialty: true,
            city: true,
          },
        },
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundError('Cita');
    }

    // Verificar permisos
    if (userRole !== 'admin') {
      if (userRole === 'patient' && appointment.patientId !== userId) {
        throw new ForbiddenError('No tienes permiso para ver esta cita');
      }
      if (userRole === 'doctor') {
        const doctor = await prisma.doctor.findFirst({
          where: { userId },
          select: { id: true },
        });
        if (!doctor || appointment.doctorId !== doctor.id) {
          throw new ForbiddenError('No tienes permiso para ver esta cita');
        }
      }
    }

    return appointment;
  }

  /**
   * Actualiza el estado de una cita
   */
  static async updateAppointmentStatus(id, status, userId, userRole) {
    if (!validateUUID(id)) {
      throw new ValidationError('ID de cita inválido');
    }

    const validStatuses = ['pending', 'confirmed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new ValidationError(`Estado inválido. Debe ser uno de: ${validStatuses.join(', ')}`);
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: {
          select: { userId: true },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundError('Cita');
    }

    // Verificar permisos
    if (userRole !== 'admin') {
      if (userRole === 'patient' && appointment.patientId !== userId) {
        throw new ForbiddenError('No tienes permiso para actualizar esta cita');
      }
      if (userRole === 'doctor' && appointment.doctor.userId !== userId) {
        throw new ForbiddenError('No tienes permiso para actualizar esta cita');
      }
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status },
      include: {
        doctor: {
          include: {
            specialty: true,
            city: true,
          },
        },
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Obtiene todas las citas (solo para admin)
   */
  static async getAllAppointments() {
    return await prisma.appointment.findMany({
      include: {
        doctor: {
          include: {
            specialty: true,
            city: true,
          },
        },
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { dateTime: 'desc' },
    });
  }
}



