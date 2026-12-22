const express = require("express");
const router = express.Router();
const { createMedication, getMedications, createBatch } = require("../controller/medication");
const { createBatch: createMedicationBatch, getAllBatches, getBatchById, updateBatch, deleteBatch } = require("../controller/medicationBatch");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate, medicationSchema, batchSchema } = require("../middleware/validate");

router.post("/medications", auth, authorizeRoles("admin"), validate(medicationSchema), createMedication);
router.get("/medications", auth, getMedications);
router.post("/batches", auth, authorizeRoles("admin"), validate(batchSchema), createMedicationBatch);
router.get("/batches", auth, getAllBatches);
router.get("/batches/:id", auth, getBatchById);
router.put("/batches/:id", auth, authorizeRoles("admin"), validate(batchSchema), updateBatch);
router.delete("/batches/:id", auth, authorizeRoles("admin"), deleteBatch);

module.exports = router;
