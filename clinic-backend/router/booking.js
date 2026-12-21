const express = require("express");
const router = express.Router();
const { auth } = require("../middleware/auth");
const { createBooking } = require("../controller/booking");
const { validate, bookingSchema } = require("../middleware/validate");
const idempotencyMiddleware = require("../middleware/idempotency");

router.post("/", auth, idempotencyMiddleware, validate(bookingSchema), createBooking);
module.exports = router;
