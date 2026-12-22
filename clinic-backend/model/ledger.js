const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Ledger = sequelize.define("ledger", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  invoiceId: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  type: { type: DataTypes.ENUM("debit", "credit"), allowNull: false },
  reference: { type: DataTypes.STRING, allowNull: true },
}, {
  hooks: {
    beforeUpdate: (instance) => {
      throw new Error("Ledger entries are immutable and cannot be updated");
    },
    beforeDestroy: (instance) => {
      throw new Error("Ledger entries are immutable and cannot be deleted");
    },
  },
});

module.exports = Ledger;
