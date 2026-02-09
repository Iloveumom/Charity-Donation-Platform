const { DataTypes } = require("sequelize");
const sequelize = require("../utils/db_connection");
const Project = sequelize.define("Project", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false
    },

    description: {
      type: DataTypes.TEXT
    },

    goalAmount: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
     collectedAmount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      field: 'collectedAmount'
    },
     isDefault: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});
module.exports=Project;