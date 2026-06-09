const express = require('express');
const router = express.Router();
const { User, Job } = require('../models');
const bcrypt = require('bcrypt');

router.get('/dashboard-stats', async (req, res, next) => {
    try {
        const pencariKerjaCount = await User.count({ where: { role: 'PencariKerja' } });
        const perusahaanCount = await User.count({ where: { role: 'Perusahaan' } });

        let lowonganCount = 0;
        let categoryStats = [];

        try {
            lowonganCount = await Job.count();
            const jobs = await Job.findAll({ attributes: ['category'] });
            const counts = {};
            jobs.forEach(j => {
                if (j.category) {
                    counts[j.category] = (counts[j.category] || 0) + 1;
                }
            });
            categoryStats = Object.keys(counts).map(key => ({
                category: key,
                count: counts[key]
            }));
        } catch (e) {
            lowonganCount = 0;
            categoryStats = [];
        }

        return res.status(200).json({
            success: true,
            data: {
                pencariKerja: pencariKerjaCount,
                perusahaan: perusahaanCount,
                totalLowongan: lowonganCount,
                categoryStats: categoryStats
            }
        });
    } catch (error) {
        next(error);
    }
});

router.get('/users', async (req, res, next) => {
    try {
        const users = await User.findAll({
            where: { role: 'PencariKerja' },
            attributes: ['id', 'email', 'role'],
            raw: true
        });

        return res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
});

router.post('/users', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "Email sudah terdaftar." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            email: email,
            password: hashedPassword,
            role: 'PencariKerja'
        });

        return res.status(201).json({
            success: true,
            data: { id: newUser.id, email: newUser.email, role: newUser.role }
        });
    } catch (error) {
        next(error);
    }
});

router.put('/users/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email, password } = req.body;

        const user = await User.findOne({ where: { id, role: 'PencariKerja' } });
        if (!user) {
            return res.status(404).json({ success: false, message: "User tidak ditemukan." });
        }

        const updatedData = {};
        if (email) updatedData.email = email;
        if (password) updatedData.password = await bcrypt.hash(password, 10);

        await user.update(updatedData);

        return res.status(200).json({ success: true });
    } catch (error) {
        next(error);
    }
});

router.delete('/users/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await User.findOne({ where: { id, role: 'PencariKerja' } });

        if (!user) {
            return res.status(404).json({ success: false, message: "User tidak ditemukan." });
        }

        await User.destroy({ where: { id, role: 'PencariKerja' } });
        return res.status(200).json({ success: true });
    } catch (error) {
        next(error);
    }
});

module.exports = router;