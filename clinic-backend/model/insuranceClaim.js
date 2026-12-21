const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const InsuranceClaim = sequelize.define("insurance_claim", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceId: { type: DataTypes.INTEGER, allowNull: false },
  claimAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM("pending", "approved", "rejected"), defaultValue: "pending" },
});

module.exports = InsuranceClaim;
