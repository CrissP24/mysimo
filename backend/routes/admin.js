import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js';
import {
  getStats,
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  listSpecialties,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
} from '../controllers/adminController.js';

const router = Router();

// Todas las rutas requieren autenticación y rol admin
router.use(authMiddleware);
router.use(requireRole(['admin']));

// Estadísticas
router.get('/stats', getStats);

// Usuarios
router.get('/users', listUsers);
router.get('/users/:id', getUserById);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Especialidades
router.get('/specialties', listSpecialties);
router.post('/specialties', createSpecialty);
router.put('/specialties/:id', updateSpecialty);
router.delete('/specialties/:id', deleteSpecialty);

export default router;


