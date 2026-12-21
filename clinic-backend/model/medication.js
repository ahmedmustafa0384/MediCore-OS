const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Medication = sequelize.define("medication", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sku: { type: DataTypes.STRING, unique: true, allowNull: false },
  barcode: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  activeIngredientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: "active_ingredients", key: "id" },
  },
});

module.exports = Medication;
