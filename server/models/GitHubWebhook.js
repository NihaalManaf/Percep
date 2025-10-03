const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GitHubWebhook = sequelize.define('GitHubWebhook', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    projectId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    githubConnectionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'github_connections',
        key: 'id',
      },
    },
    repositoryOwner: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    repositoryName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    githubHookId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    webhookUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    events: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['push'],
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    timestamps: true,
    tableName: 'github_webhooks',
  });

  GitHubWebhook.associate = (models) => {
    // A webhook belongs to a project
    GitHubWebhook.belongsTo(models.Project, {
      foreignKey: 'projectId',
      as: 'project',
    });

    // A webhook belongs to a GitHub connection
    GitHubWebhook.belongsTo(models.GitHubConnection, {
      foreignKey: 'githubConnectionId',
      as: 'githubConnection',
    });
  };

  return GitHubWebhook;
};