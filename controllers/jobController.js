const { Job, Company, Application } = require('../models');

const createJob = async (req, res, next) => {
    try {
        const company = await Company.findOne({ where: { userId: req.user.id } });
        if (!company) {
            return res.status(404).json({ success: false, message: "Profil data perusahaan tidak ditemukan." });
        }

        const { title, description, requirements, salary, location, category } = req.body;

        const newJob = await Job.create({
            title,
            description,
            requirements,
            salary,
            location,
            category,
            companyId: company.id
        });

        res.status(201).json({ success: true, message: "Lowongan berhasil diterbitkan!", data: newJob });
    } catch (error) {
        console.error("Error di createJob:", error);
        next(error);
    }
};

const getAllJobs = async (req, res, next) => {
    try {
        const company = await Company.findOne({ where: { userId: req.user.id } });
        if (!company) {
            return res.status(404).json({ success: false, message: "Profil data perusahaan tidak ditemukan." });
        }

        const jobs = await Job.findAll({
            where: { companyId: company.id },
            include: {
                model: Company,
                as: 'company',
                attributes: ['companyName', 'logo']
            },
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({ success: true, data: jobs });
    } catch (error) {
        console.error("Error di getAllJobs:", error);
        next(error);
    }
};

const deleteJob = async (req, res, next) => {
    try {
        const { id } = req.params;
        const company = await Company.findOne({ where: { userId: req.user.id } });

        if (!company) {
            return res.status(404).json({ success: false, message: "Akses ditolak. Profil perusahaan tidak valid." });
        }

        const job = await Job.findOne({ where: { id, companyId: company.id } });
        if (!job) {
            return res.status(404).json({ success: false, message: "Data lowongan tidak ditemukan atau bukan milik Anda." });
        }

        await job.destroy();
        res.status(200).json({ success: true, message: "Lowongan kerja berhasil dihapus secara permanen." });
    } catch (error) {
        console.error("Error di deleteJob:", error);
        next(error);
    }
};

module.exports = {
    createJob,
    getAllJobs,
    deleteJob
};