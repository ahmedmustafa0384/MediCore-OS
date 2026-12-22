const { Prescription, Patient, AuditLog } = require("../model/index");

const createPrescription = async (req, res) => {
  try {
    const { patientId, medicationName, dosage } = req.body;

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    if (patient.allergies && Array.isArray(patient.allergies) && patient.allergies.includes(medicationName)) {
      return res.status(400).json({ message: "Patient has allergy to this medication!" });
    }

    const prescription = await Prescription.create({ patientId, medicationName, dosage });

    await AuditLog.create({
      entity: "prescription",
      entityId: prescription.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { patientId, medicationName, dosage },
    });

    res.status(201).json({ message: "Prescription created successfully", prescription });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.findAll({
      include: [{ model: Patient, attributes: ["id", "mrn", "name"] }],
    });
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPrescriptionById = async (req, res) => {
  try {
    const prescription = await Prescription.findByPk(req.params.id, {
      include: [{ model: Patient, attributes: ["id", "mrn", "name"] }],
    });
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }
    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updatePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findByPk(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    const previousValues = { ...prescription.get() };
    const { medicationName, dosage } = req.body;
    await prescription.update({ medicationName, dosage });

    await AuditLog.create({
      entity: "prescription",
      entityId: prescription.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { medicationName, dosage } },
    });

    res.json({ message: "Prescription updated successfully", prescription });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deletePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findByPk(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    await AuditLog.create({
      entity: "prescription",
      entityId: prescription.id,
      action: "DELETE",
      changedBy: req.user.id,
      changes: { id: prescription.id, patientId: prescription.patientId },
    });

    await prescription.destroy();
    res.json({ message: "Prescription deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createPrescription, getAllPrescriptions, getPrescriptionById, updatePrescription, deletePrescription };
