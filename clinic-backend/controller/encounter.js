const { Encounter, Patient, AuditLog, user } = require("../model/index");

const createEncounter = async (req, res) => {
  try {
    const { patientId, doctorId, departmentId, encounterDate, chiefComplaint, diagnosis, treatmentPlan, notes } = req.body;

    const patient = await Patient.findByPk(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const encounter = await Encounter.create({
      patientId,
      doctorId: doctorId || req.user.id,
      departmentId,
      encounterDate,
      chiefComplaint,
      diagnosis,
      treatmentPlan,
      notes,
    });

    await AuditLog.create({
      entity: "encounter",
      entityId: encounter.id,
      action: "CREATE",
      changedBy: req.user.id,
      changes: { patientId, doctorId, departmentId, encounterDate, diagnosis },
    });

    res.status(201).json({ message: "Encounter created successfully", encounter });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllEncounters = async (req, res) => {
  try {
    const encounters = await Encounter.findAll({
      include: [
        { model: Patient, as: "patient", attributes: ["id", "mrn", "name"] },
        { model: user, as: "doctor", attributes: ["id", "name"] },
      ],
    });
    res.json(encounters);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getEncounterById = async (req, res) => {
  try {
    const encounter = await Encounter.findByPk(req.params.id, {
      include: [
        { model: Patient, as: "patient", attributes: ["id", "mrn", "name"] },
        { model: user, as: "doctor", attributes: ["id", "name"] },
      ],
    });
    if (!encounter) {
      return res.status(404).json({ message: "Encounter not found" });
    }
    res.json(encounter);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateEncounter = async (req, res) => {
  try {
    const encounter = await Encounter.findByPk(req.params.id);
    if (!encounter) {
      return res.status(404).json({ message: "Encounter not found" });
    }

    const previousValues = { ...encounter.get() };
    const { chiefComplaint, diagnosis, treatmentPlan, notes } = req.body;
    await encounter.update({ chiefComplaint, diagnosis, treatmentPlan, notes });

    await AuditLog.create({
      entity: "encounter",
      entityId: encounter.id,
      action: "UPDATE",
      changedBy: req.user.id,
      changes: { previous: previousValues, current: { chiefComplaint, diagnosis, treatmentPlan, notes } },
    });

    res.json({ message: "Encounter updated successfully", encounter });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteEncounter = async (req, res) => {
  try {
    const encounter = await Encounter.findByPk(req.params.id);
    if (!encounter) {
      return res.status(404).json({ message: "Encounter not found" });
    }

    await AuditLog.create({
      entity: "encounter",
      entityId: encounter.id,
      action: "DELETE",
      changedBy: req.user.id,
      changes: { id: encounter.id, patientId: encounter.patientId },
    });

    await encounter.destroy();
    res.json({ message: "Encounter deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createEncounter, getAllEncounters, getEncounterById, updateEncounter, deleteEncounter };
