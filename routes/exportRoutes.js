const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.get('/pdf', verifyToken, authorizeRoles('Admin'), exportController.exportDataPDF);

module.exports = router;