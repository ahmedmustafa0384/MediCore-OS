const { MedicationBatch, Patient, Prescription, Invoice, Ledger, AuditLog, Medication, ActiveIngredient } = require("../model/index");
const { Op } = require("sequelize");

const dispenseMedication = async (req, res) => {
  const { Sequelize } = require("sequelize");
  const t = await Sequelize.transaction();
  try {
    const { patientId, medicationId, quantityRequested } = req.body;

    // Authorization: only pharmacist or admin can dispense
    if (!["pharmacist", "admin"].includes(req.user.role)) {
      await t.rollback();
      return res.status(403).json({ message: "Forbidden - Only pharmacists can dispense medication" });
    }

    // 1. Check patient exists
    const patient = await Patient.findByPk(patientId, { transaction: t });
    if (!patient) {
      await t.rollback();
      return res.status(404).json({ message: "Patient not found" });
    }

    // 2. Find medication batch with row locking
    const medicationBatch = await MedicationBatch.findOne({
      where: { id: medicationId },
      include: [{ model: Medication, as: "medication", include: [{ model: ActiveIngredient, as: "activeIngredient" }] }],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!medicationBatch) {
      await t.rollback();
      return res.status(404).json({ message: "Medication batch not found" });
    }

    // Check allergy against active ingredient name (not raw text)
    if (patient.allergies && Array.isArray(patient.allergies)) {
      const allergyMatch = patient.allergies.some((allergy) =>
        medicationBatch.medication.activeIngredient.name.toLowerCase().includes(allergy.toLowerCase()) ||
        medicationBatch.medication.name.toLowerCase().includes(allergy.toLowerCase())
      );
      if (allergyMatch) {
        await t.rollback();
        return res.status(400).json({ message: "Patient has allergy to this medication" });
      }
    }

    // 3. FEFO Dispensing with row locking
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

    // 4. Create Invoice
    const invoice = await Invoice.create(
      { patientId, totalAmount: 0, status: "open" },
      { transaction: t }
    );

    // 5. Ledger entry (immutable)
    await Ledger.create(
      { invoiceId: invoice.id, amount: 0, type: "debit", reference: "dispense" },
      { transaction: t }
    );

    // 6. Audit Log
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
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { dispenseMedication };
