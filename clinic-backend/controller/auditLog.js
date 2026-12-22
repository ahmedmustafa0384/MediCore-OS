const { AuditLog } = require("../model/index");

const getAllAuditLogs = async (req, res) => {
  try {
    const { entity, action, changedBy, page = 1, limit = 50 } = req.query;

    const where = {};
    if (entity) where.entity = entity;
    if (action) where.action = action;
    if (changedBy) where.changedBy = changedBy;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / parseInt(limit)),
      auditLogs: rows,
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAuditLogById = async (req, res) => {
  try {
    const auditLog = await AuditLog.findByPk(req.params.id);
    if (!auditLog) {
      return res.status(404).json({ message: "Audit log not found" });
    }
    res.json(auditLog);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { getAllAuditLogs, getAuditLogById };
