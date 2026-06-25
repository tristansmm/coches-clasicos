const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Sembrando usuarios...');
  const adminPassword = await bcrypt.hash('admin1234', 10);
  const viewerPassword = await bcrypt.hash('familia1234', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: adminPassword, role: 'admin' },
  });

  await prisma.user.upsert({
    where: { username: 'familia' },
    update: {},
    create: { username: 'familia', password: viewerPassword, role: 'viewer' },
  });

  console.log('Sembrando estados de coche y ajustes...');

  const statuses = [
    { value: 'active', label: 'En uso', order: 0 },
    { value: 'restoration', label: 'En restauración', order: 1 },
    { value: 'stored', label: 'En depósito', order: 2 },
  ];
  for (const s of statuses) {
    await prisma.carStatus.upsert({ where: { value: s.value }, update: {}, create: s });
  }

  const existingSettings = await prisma.settings.findFirst();
  if (!existingSettings) {
    await prisma.settings.create({ data: { urgentDays: 7, soonDays: 30 } });
  }

  console.log('Sembrando coches de ejemplo...');

  const now = new Date();
  const inDays = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  const seat = await prisma.car.create({
    data: {
      brand: 'SEAT',
      model: '600 D',
      year: 1968,
      licensePlate: 'M-123456',
      vin: 'SEAT600D1968001',
      color: 'Blanco roto',
      bodyType: 'Berlina 2 puertas',
      engineCC: 633,
      power: '23.5 CV',
      fuelType: 'Gasolina',
      seats: 4,
      description: 'Heredado de mi abuelo, restaurado en 2015. Conserva el motor original.',
      status: 'active',
      estimatedValue: 9500,
      currentKm: 78500,
      oilIntervalKm: 3000,
      oilIntervalMonths: 12,
      insuranceDueDate: inDays(20),
      taxDueDate: inDays(95),
      photos: {
        create: [
          { url: '/uploads/placeholder-seat-1.jpg', isPrimary: true, caption: 'Vista frontal' },
          { url: '/uploads/placeholder-seat-2.jpg', caption: 'Interior' },
        ],
      },
      maintenance: {
        create: [
          {
            type: 'itv',
            date: inDays(-200),
            km: 76000,
            description: 'ITV pasada sin defectos',
            workshop: 'ITV Vallecas',
            itvResult: 'apto',
            itvNextDate: inDays(5),
          },
          {
            type: 'oil_change',
            date: inDays(-90),
            km: 77800,
            description: 'Cambio de aceite y filtro',
            workshop: 'Taller Clásicos Madrid',
            cost: 60,
          },
        ],
      },
    },
  });

  const bultaco = await prisma.car.create({
    data: {
      brand: 'Citroën',
      model: '2CV',
      year: 1975,
      licensePlate: 'M-654321',
      vin: 'CITROEN2CV1975002',
      color: 'Amarillo Helios',
      bodyType: 'Berlina',
      engineCC: 602,
      power: '29 CV',
      fuelType: 'Gasolina',
      seats: 4,
      description: 'Comprado en 2019 para restaurar. En proceso de restauración de chapa y pintura.',
      status: 'restoration',
      estimatedValue: 14000,
      currentKm: 102300,
      oilIntervalKm: 5000,
      oilIntervalMonths: 12,
      insuranceDueDate: inDays(45),
      taxDueDate: inDays(10),
      photos: {
        create: [
          { url: '/uploads/placeholder-2cv-1.jpg', isPrimary: true, caption: 'En el taller' },
        ],
      },
      maintenance: {
        create: [
          {
            type: 'bodywork',
            date: inDays(-30),
            description: 'Lijado y preparación de chapa para pintura',
            workshop: 'Carrocerías Retro',
            cost: 850,
          },
        ],
      },
    },
  });

  const alfa = await prisma.car.create({
    data: {
      brand: 'Alfa Romeo',
      model: 'Spider Duetto',
      year: 1972,
      licensePlate: 'M-987654',
      vin: 'ALFASPIDER1972003',
      color: 'Rojo Alfa',
      bodyType: 'Descapotable',
      engineCC: 1779,
      power: '118 CV',
      fuelType: 'Gasolina',
      seats: 2,
      description: 'El coche de las salidas de domingo. Participa en varios rallies al año.',
      status: 'active',
      estimatedValue: 38000,
      currentKm: 54200,
      oilIntervalKm: 4000,
      oilIntervalMonths: 8,
      insuranceDueDate: inDays(150),
      taxDueDate: inDays(200),
      photos: {
        create: [
          { url: '/uploads/placeholder-alfa-1.jpg', isPrimary: true, caption: 'Vista lateral' },
        ],
      },
      maintenance: {
        create: [
          {
            type: 'revision',
            date: inDays(-15),
            km: 54000,
            description: 'Revisión general previa a la temporada de rallies',
            workshop: 'Officina Italiana',
            cost: 320,
          },
        ],
      },
    },
  });

  console.log('Sembrando evento de ejemplo...');
  await prisma.event.create({
    data: {
      name: 'Rally Clásicos de Primavera',
      startDate: inDays(12),
      endDate: inDays(13),
      location: 'Sierra de Madrid',
      description: 'Concentración anual de vehículos clásicos con ruta panorámica.',
      cars: {
        create: [
          { carId: alfa.id, kmDriven: 180 },
          { carId: seat.id },
        ],
      },
    },
  });

  console.log('Seed completado.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
