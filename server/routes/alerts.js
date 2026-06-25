const express = require('express');
const ctrl = require('../controllers/alertController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, ctrl.listAlerts);
router.post('/', requireAuth, requireAdmin, ctrl.createCustomAlert);
router.put('/:id/resolve', requireAuth, requireAdmin, ctrl.resolveAlert);

module.exports = router;
