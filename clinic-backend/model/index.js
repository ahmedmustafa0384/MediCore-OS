const user = require("./user");
const department = require("./department");
const booking = require("./booking");
const Patient = require("./patient");
const Prescription = require("./prescription");
const AuditLog = require("./auditLog");
const ActiveIngredient = require("./activeIngredient");
const Medication = require("./medication");
const MedicationBatch = require("./medicationBatch");
const Invoice = require("./invoice");
const Ledger = require("./ledger");
const InsuranceClaim = require("./insuranceClaim");
const Payment = require("./payment");
const Refund = require("./refund");
const IdempotencyKey = require("./idempotencyKey");
const RefreshToken = require("./refreshToken");
const Encounter = require("./encounter");

// --- علاقات المستخدم والقسم ---
user.belongsTo(department, { foreignKey: "departmentId", as: "department" });
department.hasMany(user, { foreignKey: "departmentId", as: "doctors" });

// --- علاقات الحجز (Booking) ---
booking.belongsTo(user, { foreignKey: "userid", as: "user" });
booking.belongsTo(user, { foreignKey: "doctorid", as: "doctor" });
booking.belongsTo(department, { foreignKey: "departmentId", as: "department" });

// --- علاقات المريض والوصفات ---
Patient.hasMany(Prescription, { foreignKey: "patientId" });
Prescription.belongsTo(Patient, { foreignKey: "patientId" });

// --- علاقات الأدوية ---
ActiveIngredient.hasMany(Medication, { foreignKey: "activeIngredientId", as: "medications" });
Medication.belongsTo(ActiveIngredient, { foreignKey: "activeIngredientId", as: "activeIngredient" });
Medication.hasMany(MedicationBatch, { foreignKey: "medicationId" });
MedicationBatch.belongsTo(Medication, { foreignKey: "medicationId" });

// --- علاقات الفواتير ---
Invoice.hasMany(Ledger, { foreignKey: "invoiceId" });
Ledger.belongsTo(Invoice, { foreignKey: "invoiceId" });
Invoice.hasOne(InsuranceClaim, { foreignKey: "invoiceId" });
InsuranceClaim.belongsTo(Invoice, { foreignKey: "invoiceId" });
Invoice.hasMany(Payment, { foreignKey: "invoiceId" });
Payment.belongsTo(Invoice, { foreignKey: "invoiceId" });
Invoice.hasMany(Refund, { foreignKey: "invoiceId" });
Refund.belongsTo(Invoice, { foreignKey: "invoiceId" });

// --- علاقات التوكن المجدد ---
user.hasMany(RefreshToken, { foreignKey: "userId", as: "refreshTokens" });
RefreshToken.belongsTo(user, { foreignKey: "userId", as: "user" });

// --- علاقات المقابلة الطبية (Encounter) ---
Patient.hasMany(Encounter, { foreignKey: "patientId", as: "encounters" });
Encounter.belongsTo(Patient, { foreignKey: "patientId", as: "patient" });
user.hasMany(Encounter, { foreignKey: "doctorId", as: "doctorEncounters" });
Encounter.belongsTo(user, { foreignKey: "doctorId", as: "doctor" });
department.hasMany(Encounter, { foreignKey: "departmentId", as: "departmentEncounters" });
Encounter.belongsTo(department, { foreignKey: "departmentId", as: "department" });

module.exports = {
  user,
  department,
  booking,
  Patient,
  Prescription,
  AuditLog,
  ActiveIngredient,
  Medication,
  MedicationBatch,
  Invoice,
  Ledger,
  InsuranceClaim,
  Payment,
  Refund,
  IdempotencyKey,
  RefreshToken,
  Encounter,
};
