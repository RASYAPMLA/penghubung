const PDFDocument = require('pdfkit');
const { User, Job } = require('../models');

exports.exportDataPDF = async (req, res, next) => {
    try {
        const users = await User.findAll({ attributes: ['id', 'email', 'role'] });
        const jobs = await Job.findAll({ attributes: ['id', 'title', 'salary', 'status'] });

        const doc = new PDFDocument({ margin: 50 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=Laporan_JobPortal.pdf');
        doc.pipe(res);

        doc.fontSize(20).text('LAPORAN MASTER DATA JOB PORTAL', { align: 'center' });
        doc.moveDown(2);

        doc.fontSize(14).text('1. Data Pengguna (Users)', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10);
        users.forEach((user, index) => {
            doc.text(`${index + 1}. ID: ${user.id} | Email: ${user.email} | Role: ${user.role}`);
        });

        doc.moveDown(2);

        doc.fontSize(14).text('2. Data Lowongan Pekerjaan (Jobs)', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10);
        if (jobs.length === 0) {
            doc.text('Belum ada data lowongan pekerjaan.');
        } else {
            jobs.forEach((job, index) => {
                doc.text(`${index + 1}. ID: ${job.id} | Judul: ${job.title} | Gaji: ${job.salary || 'Tidak dicantumkan'} | Status: ${job.status}`);
            });
        }

        doc.end();
    } catch (error) {
        next(error);
    }
};