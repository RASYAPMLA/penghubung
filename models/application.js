const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Application = sequelize.define('Application', {
    status: {
        type: DataTypes.ENUM('Pending', 'Reviewed', 'Accepted', 'Rejected'),
        defaultValue: 'Pending'
    }
});

module.exports = Application;