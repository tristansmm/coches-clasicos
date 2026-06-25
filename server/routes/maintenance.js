const express = require('express');
const ctrl = require('../controllers/maintenanceController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/car/:carId', requireAuth, ctrl.listByCar);
router.post('/car/:carId', requireAuth, requireAdmin, upload.array('files', 10), ctrl.createRecord);
router.put('/:id', requireAuth, requireAdmin, ctrl.updateRecord);
router.delete('/:id', requireAuth, requireAdmin, ctrl.deleteRecord);

module.exports = router;
