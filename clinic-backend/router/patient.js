const express = require("express");
const router = express.Router();
const { createPatient, getAllPatients, getPatientById, updatePatient, deletePatient } = require("../controller/patient");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const patientSchema = Joi.object({
  mrn: Joi.string().min(3).max(50).required(),
  name: Joi.string().min(2).max(100).required(),
  dob: Joi.date().iso().required(),
  gender: Joi.string().valid("male", "female").required(),
  allergies: Joi.array().items(Joi.string()).optional(),
});

router.post("/", auth, authorizeRoles("admin", "receptionist", "doctor"), validate(patientSchema), createPatient);
router.get("/", auth, getAllPatients);
router.get("/:id", auth, getPatientById);
router.put("/:id", auth, authorizeRoles("admin", "receptionist", "doctor"), validate(patientSchema), updatePatient);
router.delete("/:id", auth, authorizeRoles("admin"), deletePatient);

module.exports = router;
