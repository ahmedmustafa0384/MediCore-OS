const request = require("supertest");
const { Sequelize } = require("sequelize");
const app = require("../index");
const db = require("../config/database");
const { MedicationBatch, Medication, Patient, Invoice } = require("../model/index");

let adminToken, doctorToken, patientId, medicationId, batchId, invoiceId;

beforeAll(async () => {
  await db.authenticate();
  await db.sync({ force: true });

  // Create admin user
  await request(app).post("/user/register").send({
    name: "Admin User",
    email: "admin@clinic.com",
    password: "Admin123!",
    phone: "01234567890",
    address: "Cairo",
    gender: "male",
    role: "admin",
  });

  // Create doctor user
  await request(app).post("/user/register").send({
    name: "Doctor User",
    email: "doctor@clinic.com",
    password: "Doctor123!",
    phone: "01234567891",
    address: "Cairo",
    gender: "female",
    role: "doctor",
  });

  // Login admin
  const adminLogin = await request(app).post("/user/login").send({
    email: "admin@clinic.com",
    password: "Admin123!",
  });
  adminToken = adminLogin.body.token;

  // Login doctor
  const doctorLogin = await request(app).post("/user/login").send({
    email: "doctor@clinic.com",
    password: "Doctor123!",
  });
  doctorToken = doctorLogin.body.token;

  // Create patient
  const patientRes = await request(app)
    .post("/patient")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      mrn: "MRN-001",
      name: "Test Patient",
      dob: "1990-01-01",
      gender: "male",
      allergies: ["Penicillin"],
    });
  patientId = patientRes.body.id;

  // Create active ingredient and medication
  const { ActiveIngredient } = require("../model/index");
  const ingredient = await ActiveIngredient.create({ name: "Paracetamol" });
  const med = await Medication.create({
    sku: "SKU-001",
    barcode: "BAR-001",
    name: "Paracetamol 500mg",
    activeIngredientId: ingredient.id,
  });
  medicationId = med.id;

  // Create batch
  const batch = await MedicationBatch.create({
    medicationId,
    batchNumber: "BATCH-001",
    expiryDate: "2027-01-01",
    quantity: 100,
  });
  batchId = batch.id;

  // Create invoice
  const inv = await Invoice.create({
    patientId,
    totalAmount: 100.0,
    status: "closed",
  });
  invoiceId = inv.id;
});

afterAll(async () => {
  await db.close();
});

describe("RBAC Tests", () => {
  test("Doctor should not access admin-only routes", async () => {
    const res = await request(app)
      .post("/medication/medications")
      .set("Authorization", `Bearer ${doctorToken}`)
      .send({
        sku: "SKU-002",
        barcode: "BAR-002",
        name: "Test Med",
        activeIngredientId: 1,
      });
    expect(res.status).toBe(403);
  });

  test("Admin should access admin-only routes", async () => {
    const res = await request(app)
      .post("/medication/medications")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        sku: "SKU-002",
        barcode: "BAR-002",
        name: "Test Med",
        activeIngredientId: 1,
      });
    expect(res.status).toBe(201);
  });
});

describe("Race Condition Tests", () => {
  test("Should prevent double dispensing with concurrent requests", async () => {
    const requests = Array(10).fill(null).map(() =>
      request(app)
        .post("/dispense/dispense")
        .set("Authorization", `Bearer ${doctorToken}`)
        .set("Idempotency-Key", `race-test-${Date.now()}-${Math.random()}`)
        .send({
          patientId,
          medicationId,
          quantityRequested: 10,
        })
    );

    const results = await Promise.all(requests);
    const successCount = results.filter((r) => r.status === 201).length;
    const failCount = results.filter((r) => r.status === 400).length;

    // Only one should succeed due to row locking
    expect(successCount).toBeLessThanOrEqual(1);
    expect(successCount + failCount).toBe(10);
  });
});

describe("Invoice Protection Tests", () => {
  test("Should not modify closed invoices", async () => {
    const res = await request(app)
      .put(`/invoice/${invoiceId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ totalAmount: 999999 });
    expect(res.status).toBe(403);
  });
});
