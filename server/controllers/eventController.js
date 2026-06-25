const prisma = require('../utils/prisma');

async function listEvents(req, res) {
  const { from, to, carId } = req.query;
  const where = {};
  if (from || to) {
    where.startDate = {};
    if (from) where.startDate.gte = new Date(from);
    if (to) where.startDate.lte = new Date(to);
  }
  if (carId) {
    where.cars = { some: { carId: Number(carId) } };
  }

  const events = await prisma.event.findMany({
    where,
    include: { cars: { include: { car: true } } },
    orderBy: { startDate: 'asc' },
  });
  res.json(events);
}

async function getEvent(req, res) {
  const id = Number(req.params.id);
  const event = await prisma.event.findUnique({
    where: { id },
    include: { cars: { include: { car: true } } },
  });
  if (!event) return res.status(404).json({ error: 'Evento no encontrado' });
  res.json(event);
}

async function createEvent(req, res) {
  const data = req.body;
  const carIds = data.carIds || [];

  const event = await prisma.event.create({
    data: {
      name: data.name,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      location: data.location || null,
      description: data.description || null,
      photos: data.photos || [],
      cars: {
        create: carIds.map((carId) => ({ carId: Number(carId) })),
      },
    },
    include: { cars: { include: { car: true } } },
  });

  res.status(201).json(event);
}

async function updateEvent(req, res) {
  const id = Number(req.params.id);
  const data = req.body;

  const updateData = {};
  ['name', 'location', 'description'].forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f];
  });
  if (data.startDate !== undefined) updateData.startDate = new Date(data.startDate);
  if (data.endDate !== undefined) updateData.endDate = data.endDate ? new Date(data.endDate) : null;
  if (data.photos !== undefined) updateData.photos = data.photos;

  const event = await prisma.event.update({ where: { id }, data: updateData });

  if (data.carIds !== undefined) {
    await prisma.eventCar.deleteMany({ where: { eventId: id } });
    await prisma.eventCar.createMany({
      data: data.carIds.map((carId) => ({ eventId: id, carId: Number(carId) })),
    });
  }

  const full = await prisma.event.findUnique({
    where: { id },
    include: { cars: { include: { car: true } } },
  });
  res.json(full);
}

async function deleteEvent(req, res) {
  const id = Number(req.params.id);
  await prisma.event.delete({ where: { id } });
  res.status(204).send();
}

async function updateEventCar(req, res) {
  const eventId = Number(req.params.id);
  const carId = Number(req.params.carId);
  const { kmDriven, result } = req.body;

  const eventCar = await prisma.eventCar.update({
    where: { eventId_carId: { eventId, carId } },
    data: {
      kmDriven: kmDriven !== undefined ? Number(kmDriven) : undefined,
      result: result !== undefined ? result : undefined,
    },
  });
  res.json(eventCar);
}

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  updateEventCar,
};
