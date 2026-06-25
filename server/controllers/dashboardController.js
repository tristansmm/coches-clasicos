const prisma = require('../utils/prisma');
const { recomputeAlerts, getActiveAlertsWithUrgency } = require('../utils/alertEngine');

async function getDashboard(req, res) {
  const isAdmin = req.user?.role === 'admin';
  await recomputeAlerts();

  const [carCount, cars, alerts, recentMaintenance, upcomingEvents] = await Promise.all([
    prisma.car.count(),
    prisma.car.findMany({ include: { photos: true } }),
    getActiveAlertsWithUrgency(),
    prisma.maintenanceRecord.findMany({
      orderBy: { date: 'desc' },
      take: 5,
      include: { car: true },
    }),
    prisma.event.findMany({
      where: { startDate: { gte: new Date(), lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } },
      include: { cars: { include: { car: true } } },
      orderBy: { startDate: 'asc' },
    }),
  ]);

  const totalValue = isAdmin
    ? cars.reduce((sum, c) => sum + (c.estimatedValue || 0), 0)
    : undefined;

  res.json({
    carCount,
    totalValue,
    alerts: alerts.slice(0, 10),
    recentMaintenance,
    upcomingEvents,
  });
}

module.exports = { getDashboard };
