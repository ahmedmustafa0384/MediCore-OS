const { user, department, booking, AuditLog } = require("../model/index");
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
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createBooking };
