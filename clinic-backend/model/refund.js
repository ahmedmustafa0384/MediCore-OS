const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Refund = sequelize.define("refund", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceId: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  reason: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Refund;
