const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Commit = sequelize.define('Commit', {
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
    githubCommitId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    processedMessage: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    author: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    filesChanged: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    additions: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    deletions: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  }, {
    timestamps: true,
    tableName: 'commits',
  });

  Commit.associate = (models) => {
    // A commit belongs to a project
    Commit.belongsTo(models.Project, {
      foreignKey: 'projectId',
      as: 'project',
    });

    // A commit can have many progress updates
    Commit.hasMany(models.ProgressUpdate, {
      foreignKey: 'commitId',
      as: 'progressUpdates',
    });
  };

  return Commit;
};