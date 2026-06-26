require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');

const authRoutes = require('./routes/auth');
const carRoutes = require('./routes/cars');
const maintenanceRoutes = require('./routes/maintenance');
const eventRoutes = require('./routes/events');
const alertRoutes = require('./routes/alerts');
const dashboardRoutes = require('./routes/dashboard');
const userRoutes = require('./routes/users');
const carStatusRoutes = require('./routes/carStatuses');
const settingsRoutes = require('./routes/settings');
const { recomputeAlerts } = require('./utils/alertEngine');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/car-statuses', carStatusRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Sirve el frontend ya compilado (copiado a server/public/ en el build de despliegue)
// para que backend + frontend corran como un único proceso autocontenido
// (p. ej. en Hostinger Node.js App Manager)
const clientDist = path.join(__dirname, 'public');
app.use(express.static(clientDist));
app.get(/^\/(?!api|uploads).*/, (req, res, next) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor API escuchando en http://localhost:${PORT}`);
});

// Recalcula las alertas (ITV, seguro, impuesto, aceite) una vez al día a las 06:00
cron.schedule('0 6 * * *', () => {
  recomputeAlerts().catch((err) => console.error('Error al recalcular alertas:', err));
});

// Recalculo inicial al arrancar
recomputeAlerts().catch((err) => console.error('Error al recalcular alertas:', err));
