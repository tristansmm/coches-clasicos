const prisma = require('../utils/prisma');

async function getSettingsSingleton() {
  let settings = await prisma.settings.findFirst();
  if (!settings) {
    settings = await prisma.settings.create({ data: {} });
  }
  return settings;
}

async function getSettings(req, res) {
  const settings = await getSettingsSingleton();
  res.json(settings);
}

async function updateSettings(req, res) {
  const { urgentDays, soonDays } = req.body;
  const current = await getSettingsSingleton();

  const updateData = {};
  if (urgentDays !== undefined) updateData.urgentDays = Number(urgentDays);
  if (soonDays !== undefined) updateData.soonDays = Number(soonDays);

  const settings = await prisma.settings.update({ where: { id: current.id }, data: updateData });
  res.json(settings);
}

module.exports = { getSettings, updateSettings, getSettingsSingleton };
