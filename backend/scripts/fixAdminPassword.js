import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Corrigiendo contraseñas de usuarios...\n');

  // 1. Admin
  const adminPasswordHash = await bcrypt.hash('Admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mysimo.ec' },
    update: {
      passwordHash: adminPasswordHash,
      name: 'Administrador General',
      role: 'admin',
    },
    create: {
      id: uuidv4(),
      name: 'Administrador General',
      email: 'admin@mysimo.ec',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  });
  const adminTest = await bcrypt.compare('Admin123', admin.passwordHash);
  console.log(`✅ Admin: ${admin.email} / Admin123 - ${adminTest ? 'OK' : 'ERROR'}`);

  // 2. Doctores
  const doctorPasswordHash = await bcrypt.hash('123456', 10);
  for (let i = 1; i <= 5; i++) {
    const user = await prisma.user.upsert({
      where: { email: `doctor${i}@mail.com` },
      update: {
        passwordHash: doctorPasswordHash,
      },
      create: {
        id: uuidv4(),
        name: `Doctor ${i}`,
        email: `doctor${i}@mail.com`,
        passwordHash: doctorPasswordHash,
        role: 'doctor',
      },
    });
    const test = await bcrypt.compare('123456', user.passwordHash);
    console.log(`✅ Doctor ${i}: ${user.email} / 123456 - ${test ? 'OK' : 'ERROR'}`);
  }

  // 3. Pacientes
  const patientPasswordHash = await bcrypt.hash('123456', 10);
  for (let i = 1; i <= 3; i++) {
    const user = await prisma.user.upsert({
      where: { email: `paciente${i}@mail.com` },
      update: {
        passwordHash: patientPasswordHash,
      },
      create: {
        id: uuidv4(),
        name: `Paciente ${i}`,
        email: `paciente${i}@mail.com`,
        passwordHash: patientPasswordHash,
        role: 'patient',
      },
    });
    const test = await bcrypt.compare('123456', user.passwordHash);
    console.log(`✅ Paciente ${i}: ${user.email} / 123456 - ${test ? 'OK' : 'ERROR'}`);
  }

  console.log('\n✅ Todas las contraseñas han sido corregidas y verificadas!');
  console.log('\n📋 Credenciales de prueba:');
  console.log('   👨‍💼 Admin:    admin@mysimo.ec / Admin123');
  console.log('   👨‍⚕️ Doctor:   doctor1@mail.com / 123456');
  console.log('   👤 Paciente: paciente1@mail.com / 123456');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

