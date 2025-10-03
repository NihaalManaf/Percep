const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Requirement = sequelize.define('Requirement', {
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
    originalText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    processedText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'completed', 'rejected'),
      defaultValue: 'pending',
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium',
    },
  }, {
    timestamps: true,
    tableName: 'requirements',
  });

  Requirement.associate = (models) => {
    // A requirement belongs to a project
    Requirement.belongsTo(models.Project, {
      foreignKey: 'projectId',
      as: 'project',
    });

    // A requirement can have many progress updates
    Requirement.hasMany(models.ProgressUpdate, {
      foreignKey: 'requirementId',
      as: 'progressUpdates',
    });
  };

  return Requirement;
};