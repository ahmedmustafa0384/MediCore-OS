const express = require("express");
const router = express.Router();
const { dispenseMedication } = require("../controller/dispense");
const { auth } = require("../middleware/auth");
const idempotencyMiddleware = require("../middleware/idempotency");

router.post("/dispense", auth, idempotencyMiddleware, dispenseMedication);

module.exports = router;
