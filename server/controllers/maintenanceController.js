const prisma = require('../utils/prisma');

function publicFileUrl(filename) {
  return `/uploads/${filename}`;
}

async function listByCar(req, res) {
  const carId = Number(req.params.carId);
  const { type } = req.query;

  const where = { carId };
  if (type) where.type = type;

  const records = await prisma.maintenanceRecord.findMany({
    where,
    orderBy: { date: 'desc' },
  });
  res.json(records);
}

async function createRecord(req, res) {
  const carId = Number(req.params.carId);
  const data = req.body;
  const files = (req.files || []).map((f) => publicFileUrl(f.filename));

  const record = await prisma.maintenanceRecord.create({
    data: {
      carId,
      type: data.type,
      date: new Date(data.date),
      km: data.km ? Number(data.km) : null,
      description: data.description,
      workshop: data.workshop || null,
      cost: data.cost ? Number(data.cost) : null,
      itvResult: data.itvResult || null,
      itvNextDate: data.itvNextDate ? new Date(data.itvNextDate) : null,
      files,
    },
  });

  if (data.km) {
    await prisma.car.update({ where: { id: carId }, data: { currentKm: Number(data.km) } });
  }

  res.status(201).json(record);
}

async function updateRecord(req, res) {
  const id = Number(req.params.id);
  const data = req.body;

  const updateData = {};
  ['type', 'description', 'workshop', 'itvResult'].forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f];
  });
  if (data.date !== undefined) updateData.date = new Date(data.date);
  if (data.itvNextDate !== undefined) updateData.itvNextDate = data.itvNextDate ? new Date(data.itvNextDate) : null;
  if (data.km !== undefined) updateData.km = data.km ? Number(data.km) : null;
  if (data.cost !== undefined) updateData.cost = data.cost ? Number(data.cost) : null;

  const record = await prisma.maintenanceRecord.update({ where: { id }, data: updateData });
  res.json(record);
}

async function deleteRecord(req, res) {
  const id = Number(req.params.id);
  await prisma.maintenanceRecord.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listByCar, createRecord, updateRecord, deleteRecord };
