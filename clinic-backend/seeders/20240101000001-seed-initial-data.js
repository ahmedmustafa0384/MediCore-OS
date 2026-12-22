"use strict";

const bcrypt = require("bcryptjs");

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create departments
    await queryInterface.bulkInsert(
      "departments",
      [
        { name: "Cardiology", createdAt: new Date(), updatedAt: new Date() },
        { name: "Pediatrics", createdAt: new Date(), updatedAt: new Date() },
        { name: "General Medicine", createdAt: new Date(), updatedAt: new Date() },
        { name: "Pharmacy", createdAt: new Date(), updatedAt: new Date() },
      ],
      {}
    );

    // Create admin user
    const adminPassword = await bcrypt.hash("Admin123!", 10);
    await queryInterface.bulkInsert(
      "users",
      [
        {
          name: "System Admin",
          email: "admin@clinic.com",
          password: adminPassword,
          role: "admin",
          phone: "01234567890",
          address: "Cairo, Egypt",
          gender: "male",
          medical_history: "N/A",
          departmentId: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", { email: "admin@clinic.com" }, {});
    await queryInterface.bulkDelete("departments", null, {});
  },
};
