const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Invoice = sequelize.define("invoice", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  patientId: { type: DataTypes.INTEGER, allowNull: false },
  totalAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  status: { type: DataTypes.ENUM("open", "closed", "refunded"), defaultValue: "open" },
}, {
  hooks: {
    beforeUpdate: (instance) => {
      if (instance.status === "closed" || instance._previousDataValues.status === "closed") {
        throw new Error("Closed invoices cannot be modified");
      }
    },
  },
});

module.exports = Invoice;
