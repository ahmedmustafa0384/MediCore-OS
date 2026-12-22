const express = require("express");
const router = express.Router();
const {
  getAllusers,
  register,
  updateuser,
  deleteuser,
  addDoctor,
  getDoctors,
} = require("../controller/user");
const { login, refresh, logout } = require("../controller/auth");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate, registerSchema, loginSchema, doctorSchema } = require("../middleware/validate");

router.get("/getallusers", auth, authorizeRoles("admin"), getAllusers);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/register", validate(registerSchema), register);
router.put("/update", auth, updateuser);
router.delete("/delete/:id", auth, deleteuser);
router.post("/add-doctor", auth, authorizeRoles("admin"), validate(doctorSchema), addDoctor);
router.get("/doctors", auth, getDoctors);

module.exports = router;
