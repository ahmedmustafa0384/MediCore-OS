const express = require("express");
const router = express.Router();
const { dispenseMedication } = require("../controller/dispense");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate, dispenseSchema } = require("../middleware/validate");
const idempotencyMiddleware = require("../middleware/idempotency");

router.post("/dispense", auth, authorizeRoles("pharmacist", "admin"), idempotencyMiddleware, validate(dispenseSchema), dispenseMedication);

module.exports = router;
