const express = require('express');
const ctrl = require('../controllers/eventController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, ctrl.listEvents);
router.get('/:id', requireAuth, ctrl.getEvent);
router.post('/', requireAuth, requireAdmin, ctrl.createEvent);
router.put('/:id', requireAuth, requireAdmin, ctrl.updateEvent);
router.delete('/:id', requireAuth, requireAdmin, ctrl.deleteEvent);
router.put('/:id/cars/:carId', requireAuth, requireAdmin, ctrl.updateEventCar);

module.exports = router;
