const express = require('express');
const carController = require('../controllers/carController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', optionalAuth, carController.listCars);
router.get('/:id', optionalAuth, carController.getCar);

router.post('/', requireAuth, requireAdmin, carController.createCar);
router.put('/:id', requireAuth, requireAdmin, carController.updateCar);
router.delete('/:id', requireAuth, requireAdmin, carController.deleteCar);

router.post('/:id/photos', requireAuth, requireAdmin, upload.array('photos', 20), carController.uploadPhotos);
router.put('/:id/photos/:photoId/primary', requireAuth, requireAdmin, carController.setPrimaryPhoto);
router.delete('/:id/photos/:photoId', requireAuth, requireAdmin, carController.deletePhoto);

router.post('/:id/documents', requireAuth, requireAdmin, upload.array('documents', 10), carController.uploadDocuments);
router.delete('/:id/documents/:docId', requireAuth, requireAdmin, carController.deleteDocument);

module.exports = router;
