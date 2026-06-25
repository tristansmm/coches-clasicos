const express = require('express');
const ctrl = require('../controllers/settingsController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, ctrl.getSettings);
router.put('/', requireAuth, requireAdmin, ctrl.updateSettings);

module.exports = router;
