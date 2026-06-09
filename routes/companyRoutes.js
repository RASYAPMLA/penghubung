const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const companyController = require('../controllers/companyController');

router.get('/profile', verifyToken, authorizeRoles('Perusahaan'), companyController.getCompanyProfile);
router.put('/profile', verifyToken, authorizeRoles('Perusahaan'), upload.single('logo'), companyController.updateCompanyProfile);

router.post('/jobs/create', verifyToken, authorizeRoles('Perusahaan'), companyController.createJob);
router.get('/jobs/all', verifyToken, authorizeRoles('Perusahaan'), companyController.getAllJobs);
router.delete('/jobs/:id', verifyToken, authorizeRoles('Perusahaan'), companyController.deleteJob);

module.exports = router;