const { MedicationBatch, Medication, AuditLog } = require("../model/index");

const createBatch = async (req, res) => {
  try {
    const { medicationId, batchNumber, expiryDate, quantity } = req.body;

    const medication = await Medication.findByPk(medicationId);
    if (!medication) {
      return res.status(404).json({ message: "Medication not found" });
    }

    const batch = await MedicationBatch.create({ medicationId, batchNumber, expiryDate, quantity });

    await AuditLog.create({
      entity: "medication_batch",
      entityId: batch.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { medicationId, batchNumber, expiryDate, quantity },
    });

    res.status(201).json({ message: "Medication batch created successfully", batch });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllBatches = async (req, res) => {
  try {
    const batches = await MedicationBatch.findAll({
      include: [{ model: Medication, attributes: ["id", "sku", "barcode", "name"] }],
    });
    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getBatchById = async (req, res) => {
  try {
    const batch = await MedicationBatch.findByPk(req.params.id, {
      include: [{ model: Medication, attributes: ["id", "sku", "barcode", "name"] }],
    });
    if (!batch) {
      return res.status(404).json({ message: "Medication batch not found" });
    }
    res.json(batch);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateBatch = async (req, res) => {
  try {
    const batch = await MedicationBatch.findByPk(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: "Medication batch not found" });
    }

    const previousValues = { ...batch.get() };
    const { batchNumber, expiryDate, quantity } = req.body;
    await batch.update({ batchNumber, expiryDate, quantity });

    await AuditLog.create({
      entity: "medication_batch",
      entityId: batch.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { batchNumber, expiryDate, quantity } },
    });

    res.json({ message: "Medication batch updated successfully", batch });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteBatch = async (req, res) => {
  try {
    const batch = await MedicationBatch.findByPk(req.params.id);
    if (!batch) {
      return res.status(404).json({ message: "Medication batch not found" });
    }

    await AuditLog.create({
      entity: "medication_batch",
      entityId: batch.id,
      action: "DELETE",
      changedBy: req.user.id,
      changes: { id: batch.id, batchNumber: batch.batchNumber },
    });

    await batch.destroy();
    res.json({ message: "Medication batch deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createBatch, getAllBatches, getBatchById, updateBatch, deleteBatch };
