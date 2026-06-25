const prisma = require('../utils/prisma');

async function listStatuses(req, res) {
  const statuses = await prisma.carStatus.findMany({ orderBy: { order: 'asc' } });
  res.json(statuses);
}

async function createStatus(req, res) {
  const { value, label, order } = req.body;
  if (!value || !label) {
    return res.status(400).json({ error: 'value y label son obligatorios' });
  }
  const existing = await prisma.carStatus.findUnique({ where: { value } });
  if (existing) {
    return res.status(409).json({ error: 'Ya existe un estado con ese valor' });
  }
  const status = await prisma.carStatus.create({
    data: { value, label, order: order ?? 0 },
  });
  res.status(201).json(status);
}

async function updateStatus(req, res) {
  const id = Number(req.params.id);
  const { label, order } = req.body;
  const updateData = {};
  if (label !== undefined) updateData.label = label;
  if (order !== undefined) updateData.order = order;
  const status = await prisma.carStatus.update({ where: { id }, data: updateData });
  res.json(status);
}

async function deleteStatus(req, res) {
  const id = Number(req.params.id);
  const status = await prisma.carStatus.findUnique({ where: { id } });
  if (!status) return res.status(404).json({ error: 'Estado no encontrado' });

  const inUse = await prisma.car.count({ where: { status: status.value } });
  if (inUse > 0) {
    return res.status(409).json({ error: `Hay ${inUse} coche(s) usando este estado. Cámbialos antes de eliminarlo.` });
  }

  await prisma.carStatus.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listStatuses, createStatus, updateStatus, deleteStatus };
