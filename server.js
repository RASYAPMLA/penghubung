const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const exportRoutes = require('./routes/exportRoutes');
const profileRoutes = require('./routes/profileRoutes');
const companyRoutes = require('./routes/companyRoutes');
const adminRoutes = require('./routes/adminRoutes');
const applicationRoutes = require('./routes/applicationRoutes');

const routes = [
    { path: '/api/auth', name: 'authRoutes', module: authRoutes },
    { path: '/api/jobs', name: 'jobRoutes', module: jobRoutes },
    { path: '/api/export', name: 'exportRoutes', module: exportRoutes },
    { path: '/api/profile', name: 'profileRoutes', module: profileRoutes },
    { path: '/api/company', name: 'companyRoutes', module: companyRoutes },
    { path: '/api/admin', name: 'adminRoutes', module: adminRoutes },
    { path: '/api/applications', name: 'applicationRoutes', module: applicationRoutes }
];

routes.forEach((route) => {
    if (!route.module || typeof route.module !== 'function') {
        console.error(`${route.name}" gagal dimuat!`);
        console.error(`Pastikan di dalam "backend/routes/${route.name}.js" sudah ada "module.exports = router;"`);
        const routerKosong = express.Router();
        app.use(route.path, routerKosong);
    } else {
        app.use(route.path, route.module);
    }
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true })
    .then(() => {
        console.log('✅ Database MySQL terhubung dan berhasil disinkronkan.');
        app.listen(PORT, () => {
            console.log(`🚀 Server Backend berjalan di: http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ Gagal menghubungkan ke database:', err);
    });

module.exports = app;