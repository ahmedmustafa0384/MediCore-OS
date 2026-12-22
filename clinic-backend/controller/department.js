const { department } = require("../model/index");

const getAllDepartments = async (req, res) => {
  try {
    const departmentsList = await department.findAll();
    res.json(departmentsList);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name } = req.body;
    const savedDepartment = await department.create({ name });
    res.status(201).json(savedDepartment);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { createDepartment, getAllDepartments };
