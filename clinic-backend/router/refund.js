const express = require("express");
const router = express.Router();
const { createRefund, getAllRefunds, getRefundById } = require("../controller/refund");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const refundSchema = Joi.object({
  invoiceId: Joi.number().integer().required(),
  amount: Joi.number().min(0).required(),
  reason: Joi.string().min(2).max(200).required(),
});

router.post("/", auth, authorizeRoles("admin", "billing"), validate(refundSchema), createRefund);
router.get("/", auth, getAllRefunds);
router.get("/:id", auth, getRefundById);

module.exports = router;
