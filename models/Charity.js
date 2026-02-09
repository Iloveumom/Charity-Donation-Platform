const { DataTypes } = require("sequelize");
const sequelize = require("../utils/db_connection");
const Charity = sequelize.define("Charity", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },

    category: {
      type: DataTypes.STRING,
      allowNull: false
    },

    location: {
      type: DataTypes.STRING
    },

    status: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      defaultValue: "pending"
    },
  });
module.exports=Charity; 