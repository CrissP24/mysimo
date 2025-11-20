import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding mysimo...');

  // 0. SUPER ADMIN
  // Generar hash para "Admin123" en tiempo de ejecución para asegurar que funciona
  const adminPasswordHash = await bcrypt.hash('Admin123', 10);
  console.log('✅ Hash de admin generado');
  
  await prisma.user.upsert({
    where: { email: 'admin@mysimo.ec' },
    update: {
      passwordHash: adminPasswordHash, // "Admin123"
      name: 'Administrador General',
      role: 'admin',
    },
    create: {
      id: uuidv4(),
      name: 'Administrador General',
      email: 'admin@mysimo.ec',
      passwordHash: adminPasswordHash, // "Admin123"
      role: 'admin',
    },
  });
  console.log('✅ Admin creado/actualizado: admin@mysimo.ec / Admin123');

  // 1. ESPECIALIDADES
  const specialties = [
    'Cardiología',
    'Odontología',
    'Traumatología',
    'Dermatología',
    'Pediatría',
    'Ginecología',
    'Neurología'
  ];

  for (const name of specialties) {
    await prisma.specialty.upsert({
      where: { name },    // name es unique en tu schema
      update: {},
      create: { name },
    });
  }

  // 2. CIUDADES
  const cities = [
    { name: 'Guayaquil', countryCode: 'EC' },
    { name: 'Quito', countryCode: 'EC' },
    { name: 'Manta', countryCode: 'EC' },
    { name: 'Jipijapa', countryCode: 'EC' },
  ];

  for (const c of cities) {
    await prisma.city.upsert({
      where: { name: c.name },  // 👈 usamos name, que es unique
      update: {},
      create: c,
    });
  }

  // Traer listas para usarlas abajo
  const cityList = await prisma.city.findMany();
  const specList = await prisma.specialty.findMany();
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // 3. Crear 3 pacientes
  // Generar hash para "123456" en tiempo de ejecución
  const patientPasswordHash = await bcrypt.hash('123456', 10);
  console.log('✅ Hash de pacientes generado');
  
  for (let i = 1; i <= 3; i++) {
    await prisma.user.upsert({
      where: { email: `paciente${i}@mail.com` },
      update: {
        passwordHash: patientPasswordHash, // "123456"
      },
      create: {
        id: uuidv4(),
        name: `Paciente ${i}`,
        email: `paciente${i}@mail.com`,
        passwordHash: patientPasswordHash, // "123456"
        role: 'patient',
      },
    });
  }
  console.log('✅ Pacientes creados/actualizados: paciente1@mail.com - paciente3@mail.com / 123456');

  // 4. Crear 5 doctores (2 destacados)
  // Generar hash para "123456" en tiempo de ejecución
  const doctorPasswordHash = await bcrypt.hash('123456', 10);
  console.log('✅ Hash de doctores generado');
  
  for (let i = 1; i <= 5; i++) {
    const user = await prisma.user.upsert({
      where: { email: `doctor${i}@mail.com` },
      update: {
        passwordHash: doctorPasswordHash, // "123456"
      },
      create: {
        id: uuidv4(),
        name: `Doctor ${i}`,
        email: `doctor${i}@mail.com`,
        passwordHash: doctorPasswordHash, // "123456"
        role: 'doctor',
      },
    });

    // where by unique userId
    await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        id: uuidv4(),
        userId: user.id,
        fullName: `Dr. ${user.name}`,
        specialtyId: pick(specList).id,
        cityId: pick(cityList).id,
        about: 'Atención integral con enfoque humano.',
        price: 35 + i * 5,
        insurances: ['IESS', 'Privado'],
        isFeatured: i <= 2,
        photoUrl: null,
        socialFacebook: null,
        socialInstagram: null,
        whatsapp: '+593987654321',
        status: 'active',
      },
    });
  }

  // 5. Ads opcionales para los destacados
  const docs = await prisma.doctor.findMany({
    where: { isFeatured: true },
  });

  for (const d of docs) {
    // Verificar si ya existe un ad para este doctor
    const existingAd = await prisma.adsDoctor.findFirst({
      where: { doctorId: d.id },
    });

    if (!existingAd) {
      await prisma.adsDoctor.create({
        data: {
          doctorId: d.id,
          startDate: new Date(Date.now() - 86400000),        // ayer
          endDate: new Date(Date.now() + 7 * 86400000),      // +7 días
          priority: 1,
        },
      });
    }
  }
  console.log('✅ Ads creados para doctores destacados');

  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('✅ Seed complete!');
  console.log('');
  console.log('📋 Credenciales de prueba:');
  console.log('   👨‍💼 Admin:    admin@mysimo.ec / Admin123');
  console.log('   👨‍⚕️ Doctor:   doctor1@mail.com / 123456');
  console.log('   👤 Paciente: paciente1@mail.com / 123456');
  console.log('═══════════════════════════════════════════════════════');
  console.log('');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
