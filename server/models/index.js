const { Sequelize } = require('sequelize');
const User = require('./User');
const Project = require('./Project');
const Requirement = require('./Requirement');
const Commit = require('./Commit');
const ProgressUpdate = require('./ProgressUpdate');
const GitHubConnection = require('./GitHubConnection');
const GitHubWebhook = require('./GitHubWebhook');

// Database connection
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  }
);

// Initialize models
const models = {
  User: User(sequelize),
  Project: Project(sequelize),
  Requirement: Requirement(sequelize),
  Commit: Commit(sequelize),
  ProgressUpdate: ProgressUpdate(sequelize),
  GitHubConnection: GitHubConnection(sequelize),
  GitHubWebhook: GitHubWebhook(sequelize),
};

// Define associations
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

// Add sequelize instance to models
models.sequelize = sequelize;
models.Sequelize = Sequelize;

module.exports = models;