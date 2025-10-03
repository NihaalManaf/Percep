const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Project = sequelize.define('Project', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    stakeholderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    githubRepo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'paused'),
      defaultValue: 'active',
    },
  }, {
    timestamps: true,
    tableName: 'projects',
  });

  Project.associate = (models) => {
    // A project belongs to a stakeholder
    Project.belongsTo(models.User, {
      foreignKey: 'stakeholderId',
      as: 'stakeholder',
    });

    // A project can have many developers
    Project.belongsToMany(models.User, {
      through: 'ProjectDevelopers',
      foreignKey: 'projectId',
      as: 'developers',
    });

    // A project can have many requirements
    Project.hasMany(models.Requirement, {
      foreignKey: 'projectId',
      as: 'requirements',
    });

    // A project can have many commits
    Project.hasMany(models.Commit, {
      foreignKey: 'projectId',
      as: 'commits',
    });

    // A project can have many progress updates
    Project.hasMany(models.ProgressUpdate, {
      foreignKey: 'projectId',
      as: 'progressUpdates',
    });
  };

  return Project;
};