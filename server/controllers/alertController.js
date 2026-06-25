const prisma = require('../utils/prisma');
const { recomputeAlerts, getActiveAlertsWithUrgency } = require('../utils/alertEngine');

async function listAlerts(req, res) {
  await recomputeAlerts();
  const alerts = await getActiveAlertsWithUrgency();
  res.json(alerts);
}

async function createCustomAlert(req, res) {
  const { carId, dueDate, message } = req.body;
  const alert = await prisma.alert.create({
    data: {
      carId: Number(carId),
      type: 'custom',
      dueDate: new Date(dueDate),
      message,
    },
  });
  res.status(201).json(alert);
}

async function resolveAlert(req, res) {
  const id = Number(req.params.id);
  const alert = await prisma.alert.update({ where: { id }, data: { resolved: true } });
  res.json(alert);
}

module.exports = { listAlerts, createCustomAlert, resolveAlert };
