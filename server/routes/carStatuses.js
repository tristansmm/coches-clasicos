const express = require('express');
const ctrl = require('../controllers/carStatusController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const router = express.Router();

router.get('/', optionalAuth, ctrl.listStatuses);
router.post('/', requireAuth, requireAdmin, ctrl.createStatus);
router.put('/:id', requireAuth, requireAdmin, ctrl.updateStatus);
router.delete('/:id', requireAuth, requireAdmin, ctrl.deleteStatus);

module.exports = router;
