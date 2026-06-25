const prisma = require('../utils/prisma');

function publicFileUrl(filename) {
  return `/uploads/${filename}`;
}

// Quita campos privados (valoración) cuando el usuario no es admin / modo galería pública
function sanitizeCar(car, isAdmin) {
  if (isAdmin) return car;
  const { estimatedValue, ...rest } = car;
  return {
    ...rest,
    maintenance: undefined,
  };
}

async function listCars(req, res) {
  const { brand, year, status, bodyType, q } = req.query;
  const isAdmin = req.user?.role === 'admin';

  // MySQL usa collation case-insensitive por defecto (utf8mb4_general_ci),
  // por eso no se necesita "mode: insensitive" (exclusivo del conector Postgres)
  const where = {};
  if (brand) where.brand = { equals: brand };
  if (year) where.year = Number(year);
  if (status) where.status = status;
  if (bodyType) where.bodyType = { equals: bodyType };
  if (q) {
    where.OR = [
      { brand: { contains: q } },
      { model: { contains: q } },
      { description: { contains: q } },
      { licensePlate: { contains: q } },
    ];
  }

  const cars = await prisma.car.findMany({
    where,
    include: { photos: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json(cars.map((c) => sanitizeCar(c, isAdmin)));
}

async function getCar(req, res) {
  const id = Number(req.params.id);
  const isAdmin = req.user?.role === 'admin';

  const car = await prisma.car.findUnique({
    where: { id },
    include: {
      photos: true,
      documents: true,
      maintenance: { orderBy: { date: 'desc' } },
      events: { include: { event: true } },
      alerts: { where: { resolved: false } },
    },
  });

  if (!car) return res.status(404).json({ error: 'Coche no encontrado' });
  res.json(sanitizeCar(car, isAdmin));
}

async function createCar(req, res) {
  const data = req.body;
  const car = await prisma.car.create({
    data: {
      brand: data.brand,
      model: data.model,
      year: Number(data.year),
      licensePlate: data.licensePlate || null,
      previousPlates: data.previousPlates || [],
      vin: data.vin || null,
      color: data.color || null,
      bodyType: data.bodyType || null,
      engineCC: data.engineCC ? Number(data.engineCC) : null,
      power: data.power || null,
      fuelType: data.fuelType || null,
      seats: data.seats ? Number(data.seats) : null,
      description: data.description || null,
      status: data.status || 'active',
      estimatedValue: data.estimatedValue ? Number(data.estimatedValue) : null,
      currentKm: data.currentKm ? Number(data.currentKm) : null,
      oilIntervalKm: data.oilIntervalKm ? Number(data.oilIntervalKm) : null,
      oilIntervalMonths: data.oilIntervalMonths ? Number(data.oilIntervalMonths) : null,
      insuranceDueDate: data.insuranceDueDate ? new Date(data.insuranceDueDate) : null,
      taxDueDate: data.taxDueDate ? new Date(data.taxDueDate) : null,
    },
  });
  res.status(201).json(car);
}

async function updateCar(req, res) {
  const id = Number(req.params.id);
  const data = req.body;

  const updateData = {};
  const fields = [
    'brand', 'model', 'vin', 'color', 'bodyType', 'power', 'fuelType',
    'description', 'status', 'licensePlate',
  ];
  fields.forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f];
  });

  const numFields = ['year', 'engineCC', 'seats', 'estimatedValue', 'currentKm', 'oilIntervalKm', 'oilIntervalMonths'];
  numFields.forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f] === null ? null : Number(data[f]);
  });

  const dateFields = ['insuranceDueDate', 'taxDueDate'];
  dateFields.forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f] ? new Date(data[f]) : null;
  });

  if (data.previousPlates !== undefined) updateData.previousPlates = data.previousPlates;

  const car = await prisma.car.update({ where: { id }, data: updateData });
  res.json(car);
}

async function deleteCar(req, res) {
  const id = Number(req.params.id);
  await prisma.car.delete({ where: { id } });
  res.status(204).send();
}

async function uploadPhotos(req, res) {
  const carId = Number(req.params.id);
  const files = req.files || [];
  if (files.length === 0) return res.status(400).json({ error: 'No se han recibido archivos' });

  const existingCount = await prisma.carPhoto.count({ where: { carId } });

  const created = await prisma.$transaction(
    files.map((file, idx) =>
      prisma.carPhoto.create({
        data: {
          carId,
          url: publicFileUrl(file.filename),
          isPrimary: existingCount === 0 && idx === 0,
        },
      })
    )
  );

  res.status(201).json(created);
}

async function setPrimaryPhoto(req, res) {
  const carId = Number(req.params.id);
  const photoId = Number(req.params.photoId);

  await prisma.$transaction([
    prisma.carPhoto.updateMany({ where: { carId }, data: { isPrimary: false } }),
    prisma.carPhoto.update({ where: { id: photoId }, data: { isPrimary: true } }),
  ]);

  res.json({ ok: true });
}

async function deletePhoto(req, res) {
  const photoId = Number(req.params.photoId);
  await prisma.carPhoto.delete({ where: { id: photoId } });
  res.status(204).send();
}

async function uploadDocuments(req, res) {
  const carId = Number(req.params.id);
  const files = req.files || [];
  if (files.length === 0) return res.status(400).json({ error: 'No se han recibido archivos' });

  const { type, label } = req.body;

  const created = await prisma.$transaction(
    files.map((file) =>
      prisma.carDocument.create({
        data: {
          carId,
          url: publicFileUrl(file.filename),
          type: type || 'otro',
          label: label || file.originalname,
        },
      })
    )
  );

  res.status(201).json(created);
}

async function deleteDocument(req, res) {
  const docId = Number(req.params.docId);
  await prisma.carDocument.delete({ where: { id: docId } });
  res.status(204).send();
}

module.exports = {
  listCars,
  getCar,
  createCar,
  updateCar,
  deleteCar,
  uploadPhotos,
  setPrimaryPhoto,
  deletePhoto,
  uploadDocuments,
  deleteDocument,
};
