const { InsuranceClaim, Invoice, AuditLog } = require("../model/index");

const createInsuranceClaim = async (req, res) => {
  try {
    const { invoiceId, claimAmount, status } = req.body;

    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const claim = await InsuranceClaim.create({ invoiceId, claimAmount, status: status || "pending" });

    await AuditLog.create({
      entity: "insurance_claim",
      entityId: claim.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { invoiceId, claimAmount, status: claim.status },
    });

    res.status(201).json({ message: "Insurance claim created successfully", claim });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllInsuranceClaims = async (req, res) => {
  try {
    const claims = await InsuranceClaim.findAll({
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    res.json(claims);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getInsuranceClaimById = async (req, res) => {
  try {
    const claim = await InsuranceClaim.findByPk(req.params.id, {
      include: [{ model: Invoice, attributes: ["id", "patientId", "totalAmount", "status"] }],
    });
    if (!claim) {
      return res.status(404).json({ message: "Insurance claim not found" });
    }
    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateInsuranceClaim = async (req, res) => {
  try {
    const claim = await InsuranceClaim.findByPk(req.params.id);
    if (!claim) {
      return res.status(404).json({ message: "Insurance claim not found" });
    }

    const previousValues = { ...claim.get() };
    const { claimAmount, status } = req.body;
    await claim.update({ claimAmount, status });

    await AuditLog.create({
      entity: "insurance_claim",
      entityId: claim.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { claimAmount, status } },
    });

    res.json({ message: "Insurance claim updated successfully", claim });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createInsuranceClaim, getAllInsuranceClaims, getInsuranceClaimById, updateInsuranceClaim };
