const express = require("express");
const router = express.Router();
const { createBatch, getAllBatches, getBatchById, updateBatch, deleteBatch } = require("../controller/medicationBatch");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const batchSchema = Joi.object({
  medicationId: Joi.number().integer().required(),
  batchNumber: Joi.string().min(2).max(50).required(),
  expiryDate: Joi.date().iso().required(),
  quantity: Joi.number().integer().min(0).required(),
});

router.post("/", auth, authorizeRoles("admin"), validate(batchSchema), createBatch);
router.get("/", auth, getAllBatches);
router.get("/:id", auth, getBatchById);
router.put("/:id", auth, authorizeRoles("admin"), validate(batchSchema), updateBatch);
router.delete("/:id", auth, authorizeRoles("admin"), deleteBatch);

module.exports = router;
