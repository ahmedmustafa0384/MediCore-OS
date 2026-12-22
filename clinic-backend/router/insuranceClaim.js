const express = require("express");
const router = express.Router();
const { createInsuranceClaim, getAllInsuranceClaims, getInsuranceClaimById, updateInsuranceClaim } = require("../controller/insuranceClaim");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const insuranceClaimSchema = Joi.object({
  invoiceId: Joi.number().integer().required(),
  claimAmount: Joi.number().min(0).required(),
  status: Joi.string().valid("pending", "approved", "rejected").optional(),
});

router.post("/", auth, authorizeRoles("admin", "billing"), validate(insuranceClaimSchema), createInsuranceClaim);
router.get("/", auth, getAllInsuranceClaims);
router.get("/:id", auth, getInsuranceClaimById);
router.put("/:id", auth, authorizeRoles("admin", "billing"), validate(insuranceClaimSchema), updateInsuranceClaim);

module.exports = router;
