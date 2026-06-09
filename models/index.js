const sequelize = require('../config/database');
const User = require('./user');
const Profile = require('./profile');
const Company = require('./company');
const Job = require('./job');
const Application = require('./application');

User.hasOne(Profile, { foreignKey: 'userId', as: 'profile', onDelete: 'CASCADE' });
Profile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Company, { foreignKey: 'userId', as: 'company', onDelete: 'CASCADE' });
Company.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Company.hasMany(Job, { foreignKey: 'companyId', as: 'jobs', onDelete: 'CASCADE' });
Job.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Job.hasMany(Application, { foreignKey: 'jobId', as: 'applications', onDelete: 'CASCADE' });
Application.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

User.hasMany(Application, { foreignKey: 'userId', as: 'applications', onDelete: 'CASCADE' });
Application.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { sequelize, User, Profile, Company, Job, Application };