const { Payment, Invoice, Ledger, AuditLog } = require("../model/index");
const sequelize = require("../config/database");

const createPayment = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { invoiceId, amount, method } = req.body;

    const invoice = await Invoice.findByPk(invoiceId, { transaction: t });
    if (!invoice) {
      await t.rollback();
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "closed") {
      await t.rollback();
      return res.status(403).json({ message: "Closed invoices cannot receive payments" });
    }

    const payment = await Payment.create({ invoiceId, amount, method }, { transaction: t });

    await Ledger.create({
      invoiceId,
      amount,
      type: "credit",
      reference: `payment:${payment.id}`,
    }, { transaction: t });

    await AuditLog.create({
      entity: "payment",
      entityId: payment.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { invoiceId, amount, method },
    }, { transaction: t });

    await t.commit();
    res.status(201).json({ message: "Payment created successfully", payment });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll({
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createPayment, getAllPayments, getPaymentById };
