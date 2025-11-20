import { prisma } from './prisma.js';

/**
 * Servicio de metadatos (especialidades, ciudades, etc.)
 */
export class MetaService {
  /**
   * Obtiene todas las especialidades
   */
  static async getSpecialties() {
    return await prisma.specialty.findMany({
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Obtiene todas las ciudades
   */
  static async getCities() {
    return await prisma.city.findMany({
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Obtiene una especialidad por ID
   */
  static async getSpecialtyById(id) {
    return await prisma.specialty.findUnique({
      where: { id: Number(id) },
    });
  }

  /**
   * Obtiene una ciudad por ID
   */
  static async getCityById(id) {
    return await prisma.city.findUnique({
      where: { id: Number(id) },
    });
  }
}




