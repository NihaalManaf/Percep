const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('stakeholder', 'developer'),
      allowNull: false,
    },
  }, {
    timestamps: true,
    tableName: 'users',
  });

  User.associate = (models) => {
    // A user can have many projects (as stakeholder)
    User.hasMany(models.Project, {
      foreignKey: 'stakeholderId',
      as: 'ownedProjects',
    });

    // A user can be assigned to many projects (as developer)
    User.belongsToMany(models.Project, {
      through: 'ProjectDevelopers',
      foreignKey: 'userId',
      as: 'assignedProjects',
    });
  };

  return User;
};