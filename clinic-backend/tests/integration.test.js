const request = require("supertest");
const { Sequelize } = require("sequelize");
const app = require("../index");
const db = require("../config/database");
const {
  MedicationBatch,
  Medication,
  Patient,
  Invoice,
  User,
  RefreshToken,
} = require("../model/index");

let adminToken, doctorToken, pharmacistToken, patientId, medicationId, batchId, invoiceId, refreshToken;

beforeAll(async () => {
  await db.authenticate();
  await db.sync({ force: true });
  // Migrations are run via sequelize-cli for production; tests use sync for clean state

  // Seed admin user directly (register forces role "user" for unauthenticated requests)
  const { user: UserModel } = require("../model/index");
  const bcryptjs = require("bcryptjs");
  const adminUser = await UserModel.create({
    name: "Admin User",
    email: "admin@clinic.com",
    password: await bcryptjs.hash("Admin123!", 10),
    phone: "01234567890",
    address: "Cairo",
    gender: "male",
    role: "admin",
    medical_history: "None",
  });

  // Login admin
  const adminLogin = await request(app).post("/user/login").send({
    email: "admin@clinic.com",
    password: "Admin123!",
  });
  adminToken = adminLogin.body.accessToken;

  // Register doctor via authenticated admin (role escalation allowed for admin)
  await request(app).post("/user/register")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "Doctor User",
      email: "doctor@clinic.com",
      password: "Doctor123!",
      phone: "01234567891",
      address: "Cairo",
      gender: "female",
      role: "doctor",
    });

  // Register pharmacist via authenticated admin
  await request(app).post("/user/register")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "Pharmacist User",
      email: "pharmacist@clinic.com",
      password: "Pharm123!",
      phone: "01234567892",
      address: "Cairo",
      gender: "male",
      role: "pharmacist",
    });

  // Login doctor
  const doctorLogin = await request(app).post("/user/login").send({
    email: "doctor@clinic.com",
    password: "Doctor123!",
  });
  doctorToken = doctorLogin.body.accessToken;

  // Login pharmacist
  const pharmacistLogin = await request(app).post("/user/login").send({
    email: "pharmacist@clinic.com",
    password: "Pharm123!",
  });
  pharmacistToken = pharmacistLogin.body.accessToken;
  refreshToken = pharmacistLogin.body.refreshToken;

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
  patientId = patientRes.body.patient.id;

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
}, 30000);

afterAll(async () => {
  await db.close();
});

describe("Auth / Refresh Token Tests", () => {
  test("Should refresh access token with valid refresh token", async () => {
    const res = await request(app)
      .post("/user/refresh")
      .send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.refreshToken).not.toBe(refreshToken); // rotation
  });

  test("Should reject revoked refresh token", async () => {
    // Revoke the token first
    const stored = await RefreshToken.findOne({ where: { token: refreshToken } });
    if (stored) {
      await stored.update({ revoked: true });
    }

    const res = await request(app)
      .post("/user/refresh")
      .send({ refreshToken });
    expect(res.status).toBe(401);
  });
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

  test("Pharmacist should access dispense route", async () => {
    const res = await request(app)
      .post("/dispense/dispense")
      .set("Authorization", `Bearer ${pharmacistToken}`)
      .set("Idempotency-Key", `dispense-test-${Date.now()}`)
      .send({
        patientId,
        medicationId: batchId,
        quantityRequested: 5,
      });
    expect(res.status).toBe(201);
  });

  test("Doctor should not access dispense route", async () => {
    const res = await request(app)
      .post("/dispense/dispense")
      .set("Authorization", `Bearer ${doctorToken}`)
      .set("Idempotency-Key", `dispense-test-${Date.now()}-2`)
      .send({
        patientId,
        medicationId: batchId,
        quantityRequested: 5,
      });
    expect(res.status).toBe(403);
  });

  test("Patient CRUD - admin can create and read", async () => {
    const createRes = await request(app)
      .post("/patient")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        mrn: "MRN-002",
        name: "RBAC Test Patient",
        dob: "1985-05-05",
        gender: "female",
        allergies: [],
      });
    expect(createRes.status).toBe(201);

    const listRes = await request(app)
      .get("/patient")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
  });

  test("Doctor should not delete patients", async () => {
    const res = await request(app)
      .delete("/patient/99999")
      .set("Authorization", `Bearer ${doctorToken}`);
    expect(res.status).toBe(403);
  });
});

describe("Race Condition Tests", () => {
  test("Should prevent double dispensing with concurrent requests", async () => {
    // Create a fresh batch with limited quantity
    const batch = await MedicationBatch.create({
      medicationId,
      batchNumber: "RACE-BATCH-001",
      expiryDate: "2027-01-01",
      quantity: 10,
    });

    const requests = Array(10).fill(null).map(() =>
      request(app)
        .post("/dispense/dispense")
        .set("Authorization", `Bearer ${pharmacistToken}`)
        .set("Idempotency-Key", `race-test-${Date.now()}-${Math.random()}`)
        .send({
          patientId,
          medicationId: batch.id,
          quantityRequested: 6,
        })
    );

    const results = await Promise.all(requests);
    const successCount = results.filter((r) => r.status === 201).length;
    const failCount = results.filter((r) => r.status === 400).length;

    // Only one should succeed due to row locking (quantity 10, each requests 6)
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

  test("Should not delete closed invoices", async () => {
    const res = await request(app)
      .delete(`/invoice/${invoiceId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(403);
  });

  test("Should allow modifying open invoices", async () => {
    const openInv = await Invoice.create({
      patientId,
      totalAmount: 50.0,
      status: "open",
    });

    const res = await request(app)
      .put(`/invoice/${openInv.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ totalAmount: 75.0 });
    expect(res.status).toBe(200);
  });
});

describe("Ledger Immutability Tests", () => {
  test("Should not update ledger entries", async () => {
    const { Ledger } = require("../model/index");
    const ledger = await Ledger.create({
      invoiceId,
      amount: 10.0,
      type: "debit",
      reference: "test",
    });

    const res = await request(app)
      .put(`/ledger/${ledger.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ amount: 999.0 });
    // There's no ledger update route, but the model hook should prevent it
    // We test at the model level
    try {
      await ledger.update({ amount: 999.0 });
      expect(true).toBe(false); // Should not reach here
    } catch (error) {
      expect(error.message).toContain("immutable");
    }
  });
});
