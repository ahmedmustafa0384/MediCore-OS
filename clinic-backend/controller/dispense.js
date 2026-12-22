const { MedicationBatch, Patient, Invoice, Ledger, AuditLog, Medication, ActiveIngredient } = require("../model/index");
const sequelize = require("../config/database");

const dispenseMedication = async (req, res) => {
  const t = await sequelize.transaction();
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

    // 2. Find medication batch with row locking (lock by ID to serialize concurrent requests)
    const medicationBatch = await MedicationBatch.findOne({
      where: { id: medicationId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!medicationBatch) {
      await t.rollback();
      return res.status(404).json({ message: "Medication batch not found" });
    }

    // Fetch medication and active ingredient for allergy check
    const medication = await Medication.findByPk(medicationBatch.medicationId, {
      include: [{ model: ActiveIngredient, as: "activeIngredient" }],
      transaction: t,
    });

    if (!medication) {
      await t.rollback();
      return res.status(404).json({ message: "Medication not found" });
    }

    // Check allergy against active ingredient name (not raw text)
    if (patient.allergies && Array.isArray(patient.allergies)) {
      const allergyMatch = patient.allergies.some((allergy) =>
        medication.activeIngredient.name.toLowerCase().includes(allergy.toLowerCase()) ||
        medication.name.toLowerCase().includes(allergy.toLowerCase())
      );
      if (allergyMatch) {
        await t.rollback();
        return res.status(400).json({ message: "Patient has allergy to this medication" });
      }
    }

    // 3. FEFO Dispensing — use the already-locked batch (earliest expiry selected by caller)
    const take = Math.min(medicationBatch.quantity, quantityRequested);
    if (take <= 0) {
      await t.rollback();
      return res.status(400).json({ message: "Insufficient stock" });
    }
    await medicationBatch.decrement("quantity", { by: take, transaction: t });
    const remaining = quantityRequested - take;

    if (remaining > 0) {
      await t.rollback();
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const dispensed = [{ batchId: medicationBatch.id, quantity: take }];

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
    console.error("Dispense error:", error);
    await t.rollback();
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { dispenseMedication };
