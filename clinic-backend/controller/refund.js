const { Refund, Invoice, Ledger, AuditLog } = require("../model/index");
const sequelize = require("../config/database");

const createRefund = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { invoiceId, amount, reason } = req.body;

    const invoice = await Invoice.findByPk(invoiceId, { transaction: t });
    if (!invoice) {
      await t.rollback();
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "refunded") {
      await t.rollback();
      return res.status(403).json({ message: "Invoice already refunded" });
    }

    const refund = await Refund.create({ invoiceId, amount, reason }, { transaction: t });

    await Ledger.create({
      invoiceId,
      amount,
      type: "debit",
      reference: `refund:${refund.id}`,
    }, { transaction: t });

    await AuditLog.create({
      entity: "refund",
      entityId: refund.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { invoiceId, amount, reason },
    }, { transaction: t });

    await t.commit();
    res.status(201).json({ message: "Refund created successfully", refund });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllRefunds = async (req, res) => {
  try {
    const refunds = await Refund.findAll({
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    res.json(refunds);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getRefundById = async (req, res) => {
  try {
    const refund = await Refund.findByPk(req.params.id, {
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    if (!refund) {
      return res.status(404).json({ message: "Refund not found" });
    }
    res.json(refund);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createRefund, getAllRefunds, getRefundById };
