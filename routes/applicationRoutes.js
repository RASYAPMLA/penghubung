const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { Application, Job, Company, User, Profile } = require('../models');

router.post('/apply/:jobId', verifyToken, authorizeRoles('PencariKerja'), async (req, res, next) => {
    try {
        const { jobId } = req.params;
        const userId = req.user.id;

        const job = await Job.findByPk(jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: "Lowongan tidak ditemukan" });
        }

        const existingApplication = await Application.findOne({
            where: { userId, jobId }
        });

        if (existingApplication) {
            return res.status(400).json({ 
                success: false, 
                message: "Anda sudah melamar pekerjaan ini sebelumnya" 
            });
        }

        const application = await Application.create({
            userId,
            jobId,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: "Lamaran berhasil dikirim!",
            data: application
        });
    } catch (error) {
        console.error("Error di apply job:", error);
        next(error);
    }
});

router.get('/my-applications', verifyToken, authorizeRoles('PencariKerja'), async (req, res, next) => {
    try {
        const applications = await Application.findAll({
            where: { userId: req.user.id },
            include: [{
                model: Job,
                as: 'job',
                include: [{
                    model: Company,
                    as: 'company',
                    attributes: ['companyName', 'logo']
                }]
            }],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({ success: true, data: applications });
    } catch (error) {
        console.error("Error di my applications:", error);
        next(error);
    }
});

router.get('/company-applications', verifyToken, authorizeRoles('Perusahaan'), async (req, res, next) => {
    try {
        const company = await Company.findOne({ where: { userId: req.user.id } });
        if (!company) {
            return res.status(404).json({ 
                success: false, 
                message: "Profil perusahaan tidak ditemukan" 
            });
        }

        const jobs = await Job.findAll({
            where: { companyId: company.id },
            attributes: ['id']
        });

        const jobIds = jobs.map(j => j.id);

        const applications = await Application.findAll({
            where: { jobId: jobIds },
            include: [
                {
                    model: Job,
                    as: 'job',
                    attributes: ['title', 'location', 'salary']
                },
                {
                    model: User,
                    as: 'user',
                    attributes: ['email'],
                    include: [{
                        model: Profile,
                        as: 'profile',
                        attributes: ['fullName', 'phoneNumber', 'avatar', 'cvUrl', 'certificationUrl']
                    }]
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({ success: true, data: applications });
    } catch (error) {
        console.error("Error di company applications:", error);
        next(error);
    }
});

router.put('/update-status/:applicationId', verifyToken, authorizeRoles('Perusahaan'), async (req, res, next) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;

        const validStatuses = ['Pending', 'Reviewed', 'Accepted', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status tidak valid. Pilih: Pending, Reviewed, Accepted, atau Rejected"
            });
        }

        const application = await Application.findByPk(applicationId, {
            include: [{
                model: Job,
                as: 'job',
                include: [{
                    model: Company,
                    as: 'company',
                    where: { userId: req.user.id }
                }]
            }]
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Lamaran tidak ditemukan atau bukan milik perusahaan Anda"
            });
        }

        await application.update({ status });

        res.status(200).json({
            success: true,
            message: `Status lamaran berhasil diubah menjadi ${status}`,
            data: application
        });
    } catch (error) {
        console.error("Error di update status:", error);
        next(error);
    }
});

router.delete('/cancel/:applicationId', verifyToken, authorizeRoles('PencariKerja'), async (req, res, next) => {
    try {
        const { applicationId } = req.params;

        const application = await Application.findOne({
            where: { 
                id: applicationId,
                userId: req.user.id,
                status: 'Pending'
            }
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Lamaran tidak ditemukan atau sudah tidak bisa dibatalkan"
            });
        }

        await application.destroy();

        res.status(200).json({
            success: true,
            message: "Lamaran berhasil dibatalkan"
        });
    } catch (error) {
        console.error("Error di cancel application:", error);
        next(error);
    }
});

module.exports = router;
