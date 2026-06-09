const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Profile, Company } = require('../models');

exports.register = async (req, res, next) => {
    try {
        const { email, password, role, fullName, companyName } = req.body;

        const validRoles = ['PencariKerja', 'Perusahaan', 'Admin'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Role tidak valid! Harus 'PencariKerja', 'Perusahaan', atau 'Admin'."
            });
        }

        const checkUser = await User.findOne({ where: { email } });
        if (checkUser) {
            return res.status(400).json({ success: false, message: "Email sudah terdaftar" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ email, password: hashedPassword, role });

        if (role === 'PencariKerja') {
            await Profile.create({
                userId: user.id,
                fullName: fullName || 'Pencari Kerja Baru'
            });
        } else if (role === 'Perusahaan') {
            await Company.create({
                userId: user.id,
                companyName: companyName || 'Perusahaan Baru'
            });
        }

        res.status(201).json({ success: true, message: "Registrasi Berhasil!" });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Email atau password salah" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            message: "Login Berhasil",
            token,
            user: { id: user.id, email: user.email, role: user.role }
        });
    } catch (error) {
        next(error);
    }
};

exports.getUsersByRole = async (req, res, next) => {
    try {
        const { roleName } = req.params;

        const users = await User.findAll({
            where: { role: roleName },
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
};