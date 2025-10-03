const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GitHubConnection = sequelize.define('GitHubConnection', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    githubUserId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    githubUsername: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    accessToken: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tokenExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    scope: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  }, {
    timestamps: true,
    tableName: 'github_connections',
  });

  GitHubConnection.associate = (models) => {
    // A GitHub connection belongs to a user
    GitHubConnection.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user',
    });
  };

  return GitHubConnection;
};