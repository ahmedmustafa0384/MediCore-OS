const express = require("express");
const router = express.Router();
const { createMedication, getMedications, createBatch } = require("../controller/medication");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");

router.post("/medications", auth, authorizeRoles("admin", "doctor"), createMedication);
router.get("/medications", auth, getMedications);
router.post("/batches", auth, authorizeRoles("admin"), createBatch);

module.exports = router;
