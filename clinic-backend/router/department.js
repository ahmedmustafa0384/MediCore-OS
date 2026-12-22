const { createDepartment, getAllDepartments } = require("../controller/department");
const { Router } = require("express");
const { auth, authorizeRoles } = require("../middleware/auth");
const router = Router();

router.post("/", auth, authorizeRoles("admin"), createDepartment);
router.get("/", auth, getAllDepartments);
module.exports = router;
