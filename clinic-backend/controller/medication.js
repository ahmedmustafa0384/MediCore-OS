const { Medication, MedicationBatch, ActiveIngredient } = require("../model/index");
const { Op } = require("sequelize");

const createMedication = async (req, res) => {
  try {
    const { sku, barcode, name, activeIngredientId } = req.body;
    const medication = await Medication.create({ sku, barcode, name, activeIngredientId });
    res.status(201).json(medication);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMedications = async (req, res) => {
  try {
    const medications = await Medication.findAll({ include: ActiveIngredient });
    res.json(medications);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const createBatch = async (req, res) => {
  try {
    const { medicationId, batchNumber, expiryDate, quantity } = req.body;
    const batch = await MedicationBatch.create({ medicationId, batchNumber, expiryDate, quantity });
    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createMedication, getMedications, createBatch };
