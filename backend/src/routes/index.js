const express = require('express');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const driverRoutes = require('./driverRoutes');
const orderRoutes = require('./orderRoutes');
const statisticsRoutes = require('./statisticsRoutes');
const notificationRoutes = require('./notificationRoutes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ success: true, message: 'OK', timestamp: new Date() }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/drivers', driverRoutes);
router.use('/orders', orderRoutes);
router.use('/statistics', statisticsRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
