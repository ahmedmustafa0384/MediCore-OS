const express = require("express");
const router = express.Router();
const { createPrescription, getAllPrescriptions, getPrescriptionById, updatePrescription, deletePrescription } = require("../controller/prescription");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const prescriptionSchema = Joi.object({
  patientId: Joi.number().integer().required(),
  medicationName: Joi.string().min(2).max(100).required(),
  dosage: Joi.string().min(1).max(100).required(),
});

router.post("/", auth, authorizeRoles("admin", "doctor"), validate(prescriptionSchema), createPrescription);
router.get("/", auth, getAllPrescriptions);
router.get("/:id", auth, getPrescriptionById);
router.put("/:id", auth, authorizeRoles("admin", "doctor"), validate(prescriptionSchema), updatePrescription);
router.delete("/:id", auth, authorizeRoles("admin"), deletePrescription);

module.exports = router;
