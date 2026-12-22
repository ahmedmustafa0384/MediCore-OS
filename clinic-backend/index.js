const morgan = require("morgan");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const db = require("./config/database");

dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

// CORS with restricted origins
const allowedOrigins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",") : ["http://localhost:3000"];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
}));

// Rate limiting - stricter for auth routes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { message: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 attempts per 15 minutes
  message: { message: "Too many authentication attempts, please try again later" },
});

app.use(express.json());
app.use(morgan("dev"));

const userRouter = require("./router/user");
const departmentRouter = require("./router/department");
const dashboardRouter = require("./router/dashoard");
const bookingRouter = require("./router/booking");
const medicationRouter = require("./router/medication");
const dispenseRouter = require("./router/dispense");
const patientRouter = require("./router/patient");
const encounterRouter = require("./router/encounter");
const prescriptionRouter = require("./router/prescription");
const invoiceRouter = require("./router/invoice");
const paymentRouter = require("./router/payment");
const refundRouter = require("./router/refund");
const insuranceClaimRouter = require("./router/insuranceClaim");
const auditLogRouter = require("./router/auditLog");

app.use("/user", authLimiter, userRouter);
app.use("/department", departmentRouter);
app.use("/dashboard", dashboardRouter);
app.use("/booking", bookingRouter);
app.use("/medication", medicationRouter);
app.use("/dispense", dispenseRouter);
app.use("/patient", patientRouter);
app.use("/encounter", encounterRouter);
app.use("/prescription", prescriptionRouter);
app.use("/invoice", invoiceRouter);
app.use("/payment", paymentRouter);
app.use("/refund", refundRouter);
app.use("/insurance-claim", insuranceClaimRouter);
app.use("/audit-log", auditLogRouter);

// Global error handler - don't leak stack traces
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

db.authenticate()
  .then(() => {
    console.log("Connection has been established successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

if (process.env.NODE_ENV !== "test") {
  app.listen(process.env.PORT || 4000, () => {
    console.log("Server is running on port " + (process.env.PORT || 4000));
  });
}

module.exports = app;
