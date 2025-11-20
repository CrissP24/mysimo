import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getAllAppointments,
} from '../controllers/appointmentsController.js';

const router = Router();

router.post('/', authMiddleware, createAppointment);
router.get('/me', authMiddleware, getMyAppointments);
router.get('/all', authMiddleware, getAllAppointments); // Debe ir antes de /:id
router.get('/:id', authMiddleware, getAppointmentById);
router.put('/:id/status', authMiddleware, updateAppointmentStatus);

export default router;




