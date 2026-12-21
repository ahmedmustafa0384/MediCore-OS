const { MedicationBatch, Patient, Prescription, Invoice, Ledger, AuditLog, Medication } = require("../model/index");
const { Op } = require("sequelize");

const dispenseMedication = async (req, res) => {
  const { Sequelize } = require("sequelize");
  const t = await Sequelize.transaction();
  try {
    const { patientId, medicationId, quantityRequested } = req.body;

    // 1. Check patient allergies
    const patient = await Patient.findByPk(patientId, { transaction: t });
    if (!patient) {
      await t.rollback();
      return res.status(404).json({ message: "Patient not found" });
    }

    const medicationBatch = await MedicationBatch.findOne({
      where: { id: medicationId },
      include: [{ model: Medication, as: "medication" }],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!medicationBatch) {
      await t.rollback();
      return res.status(404).json({ message: "Medication batch not found" });
    }

    // Check allergy against active ingredient / medication name
    if (patient.allergies && patient.allergies.includes(medicationBatch.medication.name)) {
      await t.rollback();
      return res.status(400).json({ message: "Patient has allergy to this medication" });
    }

    // 2. FEFO Dispensing with row locking
    const batches = await MedicationBatch.findAll({
      where: {
        medicationId: medicationBatch.medicationId,
        quantity: { [Op.gt]: 0 },
        expiryDate: { [Op.gt]: new Date() },
      },
      order: [["expiryDate", "ASC"]],
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    let remaining = quantityRequested;
    const dispensed = [];
    for (const batch of batches) {
      if (remaining <= 0) break;
      const take = Math.min(batch.quantity, remaining);
      await batch.decrement("quantity", { by: take, transaction: t });
      dispensed.push({ batchId: batch.id, quantity: take });
      remaining -= take;
    }

    if (remaining > 0) {
      await t.rollback();
      return res.status(400).json({ message: "Insufficient stock" });
    }

    // 3. Create Invoice
    const invoice = await Invoice.create(
      { patientId, totalAmount: 0, status: "open" },
      { transaction: t }
    );

    // 4. Ledger entry (immutable)
    await Ledger.create(
      { invoiceId: invoice.id, amount: 0, type: "debit", reference: "dispense" },
      { transaction: t }
    );

    // 5. Audit Log
    await AuditLog.create(
      {
        entity: "medication_batch",
        entityId: medicationId,
        action: "DISPENSE",
        changedBy: req.user.id,
        changes: { dispensed, quantityRequested },
      },
      { transaction: t }
    );

    await t.commit();
    res.status(201).json({ message: "Medication dispensed successfully", invoice, dispensed });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};

module.exports = { dispenseMedication };
