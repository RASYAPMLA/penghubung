const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const Profile = require('../models/profile');

router.get('/me', verifyToken, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const profile = await Profile.findOne({ where: { userId } });
        
        if (!profile) {
            return res.status(404).json({ 
                success: false, 
                message: "Profil tidak ditemukan" 
            });
        }
        
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

router.put('/update', verifyToken, upload.fields([
    { name: 'cv', maxCount: 1 },
    { name: 'certification', maxCount: 1 },
    { name: 'avatar', maxCount: 1 }
]), async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { fullName, phoneNumber, githubUrl, instagramUrl, tiktokUrl } = req.body;

        const profile = await Profile.findOne({ where: { userId } });
        if (!profile) return res.status(404).json({ success: false, message: "Profil tidak ditemukan" });

        const cvUrl = req.files?.cv ? `/uploads/cvs/${req.files.cv[0].filename}` : profile.cvUrl;
        const certificationUrl = req.files?.certification ? `/uploads/certifications/${req.files.certification[0].filename}` : profile.certificationUrl;
        const avatarUrl = req.files?.avatar ? `/uploads/profiles/${req.files.avatar[0].filename}` : profile.avatar;

        await profile.update({
            fullName: fullName || profile.fullName,
            phoneNumber,
            githubUrl,
            instagramUrl,
            tiktokUrl,
            cvUrl,
            certificationUrl,
            avatar: avatarUrl
        });

        res.status(200).json({ success: true, message: "Profil berhasil diperbarui!", data: profile });
    } catch (error) {
        next(error);
    }
});

router.get('/:userId', verifyToken, async (req, res, next) => {
    try {
        const { userId } = req.params;
        const profile = await Profile.findOne({ where: { userId } });
        if (!profile) return res.status(404).json({ success: false, message: "Profil tidak ditemukan" });
        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        next(error);
    }
});

module.exports = router;