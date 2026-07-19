const express = require('express');
const orderController = require('../controllers/orderController');
const { createOrderRules, updateStatusRules, listOrdersQueryRules } = require('../validations/orderValidation');
const validate = require('../middlewares/validate');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', createOrderRules, validate, orderController.createOrder);

router.get('/', requireAuth, listOrdersQueryRules, validate, orderController.listOrders);
router.get('/export/excel', requireAuth, orderController.exportExcel);
router.get('/export/pdf', requireAuth, orderController.exportPdf);
router.get('/:orderId', requireAuth, orderController.getOrder);
router.patch('/:orderId/status', requireAuth, updateStatusRules, validate, orderController.updateStatus);
router.patch('/:orderId/approve', requireAuth, orderController.approveOrder);
router.delete('/:orderId', requireAuth, orderController.deleteOrder);

module.exports = router;
