const express = require("express");
const router = express.Router();
const { createPayment, getAllPayments, getPaymentById } = require("../controller/payment");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const Joi = require("joi");

const paymentSchema = Joi.object({
  invoiceId: Joi.number().integer().required(),
  amount: Joi.number().min(0).required(),
  method: Joi.string().min(2).max(50).required(),
});

router.post("/", auth, authorizeRoles("admin", "billing"), validate(paymentSchema), createPayment);
router.get("/", auth, getAllPayments);
router.get("/:id", auth, getPaymentById);

module.exports = router;
