const express = require("express");
const router = express.Router();
const { getAllAuditLogs, getAuditLogById } = require("../controller/auditLog");
const { auth, authorizeRoles } = require("../middleware/auth");

router.get("/", auth, authorizeRoles("admin"), getAllAuditLogs);
router.get("/:id", auth, authorizeRoles("admin"), getAuditLogById);

module.exports = router;
