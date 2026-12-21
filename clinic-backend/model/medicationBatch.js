const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const MedicationBatch = sequelize.define("medication_batch", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  medicationId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: "medications", key: "id" },
  },
  batchNumber: { type: DataTypes.STRING, allowNull: false },
  expiryDate: { type: DataTypes.DATEONLY, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
});

module.exports = MedicationBatch;
