const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Student = sequelize.define('Student', {
  StudentRegNumber: { type: DataTypes.STRING, primaryKey: true },
  StudentFirstName: { type: DataTypes.STRING, allowNull: false },
  StudentLastName: { type: DataTypes.STRING, allowNull: false },
  StudentGender: { type: DataTypes.ENUM('Male', 'Female'), allowNull: false },
  StudentEmail: { type: DataTypes.STRING, allowNull: false, unique: true },
  StudentPhoneNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
  Password: { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'Student' });

const Option = sequelize.define('Option', {
  OptionCode: { type: DataTypes.STRING, primaryKey: true },
  OptionName: { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'Option' });

const Department = sequelize.define('Department', {
  DepartmentCode: { type: DataTypes.STRING, primaryKey: true },
  DepartmentName: { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'Department' });

const Project = sequelize.define('Project', {
  ProjectCode: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ProjectName: { type: DataTypes.STRING, allowNull: false },
  ProjectProblems: { type: DataTypes.TEXT, allowNull: false },
  ProjectSolutions: { type: DataTypes.TEXT, allowNull: false },
  ProjectAbstract: { type: DataTypes.TEXT, allowNull: false },
  ProjectDissertation: DataTypes.STRING,   // uploaded file name
  ProjectSourceCodes: DataTypes.STRING,    // uploaded file name
  ProjectStatus: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'Completed'), defaultValue: 'Pending' },
}, { tableName: 'Project' });

const Supervisor = sequelize.define('Supervisor', {
  SupervisorEmail: { type: DataTypes.STRING, primaryKey: true },
  SupervisorFirstName: { type: DataTypes.STRING, allowNull: false },
  SupervisorLastName: { type: DataTypes.STRING, allowNull: false },
  SupervisorPhoneNumber: { type: DataTypes.STRING, allowNull: false },
}, { tableName: 'Supervisor' });

// Messages between a student and the supervisor of a project
const Message = sequelize.define('Message', {
  Sender: { type: DataTypes.ENUM('Student', 'Supervisor'), allowNull: false },
  Body: { type: DataTypes.TEXT, allowNull: false },
}, { tableName: 'Message' });

// Relationships (foreign keys from the FYP model)
Option.belongsTo(Student, { foreignKey: 'StudentRegNumber' });
Department.belongsTo(Option, { foreignKey: 'OptionCode' });
Project.belongsTo(Option, { foreignKey: 'OptionCode' });
Option.hasMany(Project, { foreignKey: 'OptionCode' });
Supervisor.belongsTo(Project, { foreignKey: 'ProjectCode' });
Project.hasOne(Supervisor, { foreignKey: 'ProjectCode' });

// Extra links needed by the app: who submitted the project, and its messages
Project.belongsTo(Student, { foreignKey: 'StudentRegNumber' });
Student.hasMany(Project, { foreignKey: 'StudentRegNumber' });
Message.belongsTo(Project, { foreignKey: 'ProjectCode', onDelete: 'CASCADE' });
Project.hasMany(Message, { foreignKey: 'ProjectCode' });

module.exports = { sequelize, Student, Option, Department, Project, Supervisor, Message };
