const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Job = sequelize.define('Job', {
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    requirements: { type: DataTypes.TEXT },
    salary: { type: DataTypes.STRING },
    location: { type: DataTypes.STRING },
    category: { type: DataTypes.STRING },
    status: { type: DataTypes.ENUM('Open', 'Closed'), defaultValue: 'Open' },
    companyId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'jobs',
    timestamps: true
});

module.exports = Job;