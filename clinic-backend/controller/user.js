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
    
    const hashpassword = await bcryptjs.hash(password, 10);
    const newUser = await user.create({
      name,
      birthday,
      email,
      password: hashpassword,
      phone,
      address,
      gender,
      medical_history: medical_history || "None",
    });
    
    res.status(201).json({ message: "User registered successfully", user: { id: newUser.id, name: newUser.name, email: newUser.email } });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
  }
};

const getAllusers = async (req, res) => {
  try {
    const users = await user.findAll({
      attributes: ["id", "name", "email", "role"],
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateuser = async (req, res) => {
  try {
    const { id } = req.user;
    await user.update(req.body, { where: { id } });
    res.json({ message: "User updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteuser = async (req, res) => {
  try {
    const { id } = req.user;
    await user.destroy({ where: { id } });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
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

    res.status(201).json({ message: "Doctor added successfully", doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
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
