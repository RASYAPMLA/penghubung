const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Profile = sequelize.define('Profile', {
    fullName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    phoneNumber: {
        type: DataTypes.STRING
    },
    avatar: {
        type: DataTypes.STRING
    },
    cvUrl: {
        type: DataTypes.STRING
    },
    certificationUrl: {
        type: DataTypes.STRING
    },
    githubUrl: {
        type: DataTypes.STRING
    },
    instagramUrl: {
        type: DataTypes.STRING
    },
    tiktokUrl: {
        type: DataTypes.STRING
    }
});

module.exports = Profile;