const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Prescription = sequelize.define("prescription", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  patientId: { type: DataTypes.INTEGER, allowNull: false },
  medicationName: { type: DataTypes.STRING, allowNull: false },
  dosage: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Prescription;
