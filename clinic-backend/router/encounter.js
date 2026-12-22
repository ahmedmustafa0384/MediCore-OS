const express = require("express");
const router = express.Router();
const { createEncounter, getAllEncounters, getEncounterById, updateEncounter, deleteEncounter } = require("../controller/encounter");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const encounterSchema = Joi.object({
  patientId: Joi.number().integer().required(),
  doctorId: Joi.number().integer().optional(),
  departmentId: Joi.number().integer().optional(),
  encounterDate: Joi.date().iso().required(),
  chiefComplaint: Joi.string().optional(),
  diagnosis: Joi.string().optional(),
  treatmentPlan: Joi.string().optional(),
  notes: Joi.string().optional(),
});

router.post("/", auth, authorizeRoles("admin", "doctor"), validate(encounterSchema), createEncounter);
router.get("/", auth, getAllEncounters);
router.get("/:id", auth, getEncounterById);
router.put("/:id", auth, authorizeRoles("admin", "doctor"), validate(encounterSchema), updateEncounter);
router.delete("/:id", auth, authorizeRoles("admin"), deleteEncounter);

module.exports = router;
