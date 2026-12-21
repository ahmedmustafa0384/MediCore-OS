const morgan = require("morgan");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const db = require("./config/database");

dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json());
app.use(cors());
app.use(morgan("dev"));

const userRouter = require("./router/user");
const departmentRouter = require("./router/department");
const dashboardRouter = require("./router/dashoard");
const bookingRouter = require("./router/booking");
const medicationRouter = require("./router/medication");
const dispenseRouter = require("./router/dispense");

app.use("/user", userRouter);
app.use("/department", departmentRouter);
app.use("/dashboard", dashboardRouter);
app.use("/booking", bookingRouter);
app.use("/medication", medicationRouter);
app.use("/dispense", dispenseRouter);

db.authenticate()
  .then(() => {
    console.log("Connection has been established successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

app.listen(process.env.PORT || 4000, () => {
  console.log("Server is running on port " + (process.env.PORT || 4000));
});
