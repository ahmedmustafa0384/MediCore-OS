const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Patient = sequelize.define("patient", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  mrn: { type: DataTypes.STRING, unique: true, allowNull: false }, // Medical Record Number
  name: { type: DataTypes.STRING, allowNull: false },
  dob: { type: DataTypes.DATEONLY, allowNull: false },
  gender: { type: DataTypes.ENUM("male", "female"), allowNull: false },
  allergies: { type: DataTypes.JSON, defaultValue: [] }, // Array of drug names
});

module.exports = Patient;
