const { Invoice, Patient, AuditLog } = require("../model/index");

const createInvoice = async (req, res) => {
  try {
    const { patientId, totalAmount, status } = req.body;

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const invoice = await Invoice.create({ patientId, totalAmount, status: status || "open" });

    await AuditLog.create({
      entity: "invoice",
      entityId: invoice.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { patientId, totalAmount, status: invoice.status },
    });

    res.status(201).json({ message: "Invoice created successfully", invoice });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.findAll({
      include: [{ model: Patient, attributes: ["id", "mrn", "name"] }],
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [{ model: Patient, attributes: ["id", "mrn", "name"] }],
    });
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "closed") {
      return res.status(403).json({ message: "Closed invoices cannot be modified" });
    }

    const previousValues = { ...invoice.get() };
    const { totalAmount, status } = req.body;
    await invoice.update({ totalAmount, status });

    await AuditLog.create({
      entity: "invoice",
      entityId: invoice.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { totalAmount, status } },
    });

    res.json({ message: "Invoice updated successfully", invoice });
  } catch (error) {
    if (error.message && error.message.includes("Closed invoices cannot be modified")) {
      return res.status(403).json({ message: "Closed invoices cannot be modified" });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    if (invoice.status === "closed") {
      return res.status(403).json({ message: "Closed invoices cannot be deleted" });
    }

    await AuditLog.create({
      entity: "invoice",
      entityId: invoice.id,
      action: "DELETE",
      changedBy: req.user.id,
      changes: { id: invoice.id, patientId: invoice.patientId },
    });

    await invoice.destroy();
    res.json({ message: "Invoice deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createInvoice, getAllInvoices, getInvoiceById, updateInvoice, deleteInvoice };
