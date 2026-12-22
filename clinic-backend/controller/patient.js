const { Patient, AuditLog } = require("../model/index");

const createPatient = async (req, res) => {
  try {
    const { mrn, name, dob, gender, allergies } = req.body;
    const patient = await Patient.create({ mrn, name, dob, gender, allergies: allergies || [] });

    await AuditLog.create({
      entity: "patient",
      entityId: patient.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { mrn, name, dob, gender, allergies },
    });

    res.status(201).json({ message: "Patient created successfully", patient });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.findAll({ attributes: { exclude: [] } });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const previousValues = { ...patient.get() };
    const { mrn, name, dob, gender, allergies } = req.body;
    await patient.update({ mrn, name, dob, gender, allergies: allergies || patient.allergies });

    await AuditLog.create({
      entity: "patient",
      entityId: patient.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { mrn, name, dob, gender, allergies } },
    });

    res.json({ message: "Patient updated successfully", patient });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    await AuditLog.create({
      entity: "patient",
      entityId: patient.id,
      action: "DELETE",
      changedBy: req.user.id,
      changes: { mrn: patient.mrn, name: patient.name },
    });

    await patient.destroy();
    res.json({ message: "Patient deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createPatient, getAllPatients, getPatientById, updatePatient, deletePatient };
