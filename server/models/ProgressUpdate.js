const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProgressUpdate = sequelize.define('ProgressUpdate', {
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
    requirementId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'requirements',
        key: 'id',
      },
    },
    commitId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'commits',
        key: 'id',
      },
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('completed', 'in_progress', 'blocked'),
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  }, {
    timestamps: true,
    tableName: 'progress_updates',
  });

  ProgressUpdate.associate = (models) => {
    // A progress update belongs to a project
    ProgressUpdate.belongsTo(models.Project, {
      foreignKey: 'projectId',
      as: 'project',
    });

    // A progress update can belong to a requirement
    ProgressUpdate.belongsTo(models.Requirement, {
      foreignKey: 'requirementId',
      as: 'requirement',
    });

    // A progress update can belong to a commit
    ProgressUpdate.belongsTo(models.Commit, {
      foreignKey: 'commitId',
      as: 'commit',
    });
  };

  return ProgressUpdate;
};