const { User, Job } = require('../models');
const Sequelize = require('sequelize');

exports.getDashboardStats = async (req, res, next) => {
    try {
        const totalPencariKerja = await User.count({
            where: { role: 'PencariKerja' }
        });

        const totalPerusahaan = await User.count({
            where: { role: 'Perusahaan' }
        });

        const totalLowongan = await Job.count();

        let lowonganPerKategori = {};

        try {
            const targetColumn = 'category';

            const jobCategories = await Job.findAll({
                attributes: [
                    targetColumn,
                    [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
                ],
                group: [targetColumn],
                raw: true
            });

            if (jobCategories && jobCategories.length > 0) {
                jobCategories.forEach(item => {
                    const label = item[targetColumn] || "Umum";
                    lowonganPerKategori[label] = parseInt(item.count, 10) || 0;
                });
            }
        } catch (chartError) {
            lowonganPerKategori = { "Umum": totalLowongan };
        }

        return res.status(200).json({
            success: true,
            data: {
                totalPencariKerja,
                totalPerusahaan,
                totalLowongan,
                lowonganPerKategori
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal memuat statistik database"
        });
    }
};