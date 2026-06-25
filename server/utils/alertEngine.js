const prisma = require('./prisma');

const DAY_MS = 24 * 60 * 60 * 1000;

function daysUntil(date) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / DAY_MS);
}

// Recalcula y sincroniza las alertas "derivadas" (ITV, seguro, impuesto, aceite)
// a partir del estado actual de cada coche y su último mantenimiento.
// Las alertas "custom" (manuales) no se tocan aquí.
async function recomputeAlerts() {
  const cars = await prisma.car.findMany({
    include: {
      maintenance: { orderBy: { date: 'desc' } },
    },
  });

  for (const car of cars) {
    await syncDerivedAlertsForCar(car);
  }
}

async function syncDerivedAlertsForCar(car) {
  const upserts = [];

  // ITV: usa la próxima fecha de ITV registrada en el último registro de tipo itv
  const lastItv = car.maintenance.find((m) => m.type === 'itv' && m.itvNextDate);
  if (lastItv && lastItv.itvNextDate) {
    upserts.push(buildAlert(car.id, 'itv', lastItv.itvNextDate, `ITV de ${car.brand} ${car.model} vence`));
  }

  // Seguro
  if (car.insuranceDueDate) {
    upserts.push(buildAlert(car.id, 'insurance', car.insuranceDueDate, `Seguro de ${car.brand} ${car.model} vence`));
  }

  // Impuesto de circulación
  if (car.taxDueDate) {
    upserts.push(buildAlert(car.id, 'tax', car.taxDueDate, `Impuesto de circulación de ${car.brand} ${car.model} vence`));
  }

  // Cambio de aceite por fecha (último cambio + meses configurados)
  const lastOil = car.maintenance.find((m) => m.type === 'oil_change');
  if (lastOil && car.oilIntervalMonths) {
    const due = new Date(lastOil.date);
    due.setMonth(due.getMonth() + car.oilIntervalMonths);
    upserts.push(buildAlert(car.id, 'oil', due, `Cambio de aceite de ${car.brand} ${car.model} recomendado`));
  }

  // Cambio de aceite por km: si ya se ha superado el intervalo, marcar como vencido (hoy)
  if (lastOil && car.oilIntervalKm && car.currentKm && lastOil.km) {
    const kmSinceChange = car.currentKm - lastOil.km;
    if (kmSinceChange >= car.oilIntervalKm) {
      upserts.push(buildAlert(car.id, 'oil', new Date(), `Cambio de aceite de ${car.brand} ${car.model} por km superado`));
    }
  }

  for (const alertData of upserts) {
    const existing = await prisma.alert.findFirst({
      where: { carId: alertData.carId, type: alertData.type, resolved: false },
    });
    if (existing) {
      await prisma.alert.update({
        where: { id: existing.id },
        data: { dueDate: alertData.dueDate, message: alertData.message },
      });
    } else {
      await prisma.alert.create({ data: alertData });
    }
  }
}

function buildAlert(carId, type, dueDate, message) {
  return { carId, type, dueDate: new Date(dueDate), message };
}

async function getActiveAlertsWithUrgency() {
  const [alerts, settings] = await Promise.all([
    prisma.alert.findMany({
      where: { resolved: false },
      include: { car: true },
      orderBy: { dueDate: 'asc' },
    }),
    prisma.settings.findFirst(),
  ]);

  const urgentDays = settings?.urgentDays ?? 7;
  const soonDays = settings?.soonDays ?? 30;

  return alerts.map((a) => {
    const days = daysUntil(a.dueDate);
    let urgency = 'ok'; // verde
    if (days < urgentDays) urgency = 'urgent'; // rojo
    else if (days < soonDays) urgency = 'soon'; // naranja
    return { ...a, daysRemaining: days, urgency };
  });
}

module.exports = { recomputeAlerts, getActiveAlertsWithUrgency, daysUntil };
