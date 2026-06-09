const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

router.post('/create', verifyToken, authorizeRoles('Perusahaan'), jobController.createJob);
router.get('/all', verifyToken, authorizeRoles('Perusahaan'), jobController.getAllJobs);
router.delete('/:id', verifyToken, authorizeRoles('Perusahaan'), jobController.deleteJob);

router.get('/public', async (req, res, next) => {
    try {
        const { Job, Company } = require('../models');
        const jobs = await Job.findAll({
            where: { status: 'Open' },
            include: {
                model: Company,
                as: 'company',
                attributes: ['companyName', 'logo', 'description', 'address']
            },
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json({ success: true, data: jobs });
    } catch (error) {
        console.error("Error di public jobs:", error);
        next(error);
    }
});

router.get('/:id', async (req, res, next) => {
    try {
        const { Job, Company } = require('../models');
        const job = await Job.findOne({
            where: { id: req.params.id },
            include: {
                model: Company,
                as: 'company',
                attributes: ['companyName', 'logo', 'description', 'address']
            }
        });
        
        if (!job) {
            return res.status(404).json({ success: false, message: "Lowongan tidak ditemukan" });
        }
        
        res.status(200).json({ success: true, data: job });
    } catch (error) {
        console.error("Error di job detail:", error);
        next(error);
    }
});

module.exports = router;