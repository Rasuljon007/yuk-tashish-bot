const express = require('express');
const driverController = require('../controllers/driverController');
const { registerDriverRules } = require('../validations/driverValidation');
const validate = require('../middlewares/validate');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', registerDriverRules, validate, driverController.registerDriver);

router.get('/', requireAuth, driverController.listDrivers);
router.patch('/:driverId/approve', requireAuth, driverController.approveDriver);
router.patch('/:driverId/block', requireAuth, driverController.blockDriver);
router.patch('/:driverId/unblock', requireAuth, driverController.unblockDriver);
router.delete('/:driverId', requireAuth, driverController.deleteDriver);

module.exports = router;
