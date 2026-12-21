const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ActiveIngredient = sequelize.define("active_ingredient", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false },
});

module.exports = ActiveIngredient;
