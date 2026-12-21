const { user, department, booking, Patient, Prescription, AuditLog } = require("../model/index");
const sequelize = require("../config/database");

const createBooking = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { doctorid, date, time, reason } = req.body;
    
    // Double Booking Check with Locking
    const existing = await booking.findOne({
      where: { doctorid, date, time },
      lock: t.LOCK.UPDATE,
      transaction: t
    });

    if (existing) {
      await t.rollback();
      return res.status(409).json({ message: "Doctor is already booked at this time" });
    }

    const newBooking = await booking.create({ ...req.body, userid: req.user.id }, { transaction: t });
    
    // Audit Log
    await AuditLog.create({
      entity: 'booking',
      entityId: newBooking.id,
      action: 'CREATE',
      changedBy: req.user.id,
      changes: req.body
    }, { transaction: t });

    await t.commit();
    res.status(201).json({ message: "Booking created successfully", newBooking });
  } catch (error) {
    await t.rollback();
    res.status(500).json({ message: error.message });
  }
};

const createPrescription = async (req, res) => {
  try {
    const { patientId, medicationName } = req.body;
    const patient = await Patient.findByPk(patientId);
    
    if (patient.allergies.includes(medicationName)) {
      return res.status(400).json({ message: "Patient has allergy to this medication!" });
    }

    const prescription = await Prescription.create(req.body);
    res.status(201).json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBooking, createPrescription };
