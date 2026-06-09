const { Job, Company } = require('../models');

exports.getCompanyProfile = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : 1;

        const company = await Company.findOne({ where: { userId: userId } });
        
        if (!company) {
            return res.status(404).json({ 
                success: false, 
                message: "Profil perusahaan tidak ditemukan" 
            });
        }

        return res.status(200).json({ success: true, data: company });
    } catch (error) { 
        next(error); 
    }
};

exports.updateCompanyProfile = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : 1;
        const { companyName, description, address } = req.body;

        const company = await Company.findOne({ where: { userId: userId } });
        
        if (!company) {
            return res.status(404).json({ 
                success: false, 
                message: "Profil perusahaan tidak ditemukan" 
            });
        }

        const logo = req.file ? `/uploads/logos/${req.file.filename}` : company.logo;

        await company.update({
            companyName: companyName || company.companyName,
            description: description || company.description,
            address: address || company.address,
            logo: logo
        });

        return res.status(200).json({ 
            success: true, 
            message: "Profil perusahaan berhasil diperbarui",
            data: company 
        });
    } catch (error) { 
        next(error); 
    }
};

exports.createJob = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : 1;

        const company = await Company.findOne({ where: { userId: userId } });
        if (!company) {
            return res.status(404).json({ 
                success: false, 
                message: "Profil data perusahaan tidak ditemukan. Silakan lengkapi profil terlebih dahulu." 
            });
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

        return res.status(201).json({ 
            success: true, 
            message: "Berhasil! Lowongan kerja baru sudah dipublikasi.", 
            data: newJob 
        });
    } catch (error) { 
        next(error); 
    }
};

exports.getAllJobs = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : 1;

        const company = await Company.findOne({ where: { userId: userId } });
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
        
        return res.status(200).json({ success: true, data: jobs });
    } catch (error) { 
        next(error); 
    }
};

exports.deleteJob = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user ? req.user.id : 1;

        const company = await Company.findOne({ where: { userId: userId } });
        if (!company) {
            return res.status(404).json({ success: false, message: "Akses ditolak. Profil tidak valid." });
        }

        const job = await Job.findOne({ where: { id, companyId: company.id } });
        if (!job) {
            return res.status(404).json({ success: false, message: "Data lowongan tidak ditemukan atau bukan milik Anda." });
        }

        await job.destroy();
        return res.status(200).json({ success: true, message: "Lowongan kerja berhasil dihapus secara permanen." });
    } catch (error) {
        next(error);
    }
};