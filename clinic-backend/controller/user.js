const { user, department } = require("../model/index");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  try {
    const { name, birthday, email, password, phone, address, gender, medical_history } = req.body;
    
    const existingUser = await user.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "This email is already registered" });
    }
    
    // Prevent role escalation: only authenticated admin can specify a role other than "user"
    let assignedRole = "user";
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role === "admin" && req.body.role) {
          assignedRole = req.body.role;
        }
      } catch (err) {
        // invalid token ignored for registration
      }
    }

    const hashpassword = await bcryptjs.hash(password, 10);
    const newUser = await user.create({
      name,
      birthday,
      email,
      password: hashpassword,
      phone,
      address,
      gender,
      role: assignedRole,
      medical_history: medical_history || "None",
    });
    
    res.status(201).json({ message: "User registered successfully", user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const foundUser = await user.findOne({ where: { email } });
    if (!foundUser) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcryptjs.compare(password, foundUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: foundUser.id, role: foundUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: foundUser.id, name: foundUser.name, email: foundUser.email, role: foundUser.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllusers = async (req, res) => {
  try {
    const users = await user.findAll({
      attributes: ["id", "name", "email", "role"],
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const ALLOWED_UPDATE_FIELDS = ["name", "phone", "address", "gender", "birthday", "medical_history"];

const updateuser = async (req, res) => {
  try {
    const { id } = req.user;
    const currentUser = await user.findByPk(id);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Mass assignment protection: only allow specific fields
    const updateData = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    // Prevent role escalation via mass assignment
    if (req.body.role && req.body.role !== currentUser.role) {
      if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Forbidden - Cannot change role" });
      }
    }

    await currentUser.update(updateData);
    res.json({ message: "User updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteuser = async (req, res) => {
  try {
    const { id: targetId } = req.params;
    if (!targetId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const targetUser = await user.findByPk(targetId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Admin can delete any user; regular users can only delete themselves
    if (req.user.role !== "admin" && req.user.id !== Number(targetId)) {
      return res.status(403).json({ message: "Forbidden - Cannot delete this user" });
    }

    // Prevent self-deletion by admin
    if (req.user.role === "admin" && req.user.id === Number(targetId)) {
      return res.status(403).json({ message: "Forbidden - Admin cannot delete own account" });
    }

    await targetUser.destroy();
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const addDoctor = async (req, res) => {
  try {
    const { name, birthday, email, password, phone, address, gender, departmentId } = req.body;

    const existingUser = await user.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashpassword = await bcryptjs.hash(password, 10);
    const doctor = await user.create({
      name,
      birthday,
      email,
      password: hashpassword,
      phone,
      address,
      gender,
      role: "doctor",
      departmentId,
      medical_history: "N/A",
    });

    res.status(201).json({ message: "Doctor added successfully", doctor: { id: doctor.id, name: doctor.name, email: doctor.email } });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const getDoctors = async (req, res) => {
  try {
    const doctors = await user.findAll({
      where: { role: "doctor" },
      attributes: ["id", "name"],
      include: [{ model: department, as: "department", attributes: ["name"] }],
    });
    res.status(200).json({ message: "Doctors retrieved successfully", data: doctors });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getAllusers,
  register,
  login,
  updateuser,
  deleteuser,
  addDoctor,
  getDoctors,
};
