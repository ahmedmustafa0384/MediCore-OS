const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Payment = sequelize.define("payment", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceId: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  method: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Payment;
