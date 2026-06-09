    const express = require('express');
    const router = express.Router();
    const authController = require('../controllers/authController');

    router.post('/register', authController.register);
    router.post('/login', authController.login);
    router.get('/users/role/:roleName', authController.getUsersByRole);

    module.exports = router;