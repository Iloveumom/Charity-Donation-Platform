const { DataTypes } = require("sequelize");
const sequelize = require("../utils/db_connection");
const Donation = sequelize.define("Donation", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },

  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },

  status: {
    type: DataTypes.ENUM("PENDING", "SUCCESS", "FAILED"),
    defaultValue: "PENDING"
  },

  paymentOrderId: {
    type: DataTypes.STRING
  },

  paymentId: {
    type: DataTypes.STRING
  }
});

module.exports = Donation;