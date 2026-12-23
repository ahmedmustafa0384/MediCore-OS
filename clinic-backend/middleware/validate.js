const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(6)
    .max(100)
    .required()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{6,100}$/)
    .messages({
      "string.pattern.base":
        "Password must contain at least one lowercase letter, one uppercase letter, and one number.",
    }),
  phone: Joi.string().pattern(/^\d{11}$/).required().messages({
    "string.pattern.base": "Phone number must be 11 digits",
  }),
  address: Joi.string().required(),
  gender: Joi.string().valid("male", "female").required(),
  birthday: Joi.date().optional(),
  medical_history: Joi.string().optional(),
  departmentId: Joi.number().integer().optional(),
  role: Joi.string().valid("admin", "user", "doctor", "pharmacist", "billing").optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const doctorSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(6)
    .max(100)
    .required()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{6,100}$/)
    .messages({
      "string.pattern.base":
        "Password must contain at least one lowercase letter, one uppercase letter, and one number.",
    }),
  phone: Joi.string().pattern(/^\d{11}$/).required().messages({
    "string.pattern.base": "Phone number must be 11 digits",
  }),
  address: Joi.string().required(),
  gender: Joi.string().valid("male", "female").required(),
  birthday: Joi.date().optional(),
  departmentId: Joi.number().integer().required(),
});

const bookingSchema = Joi.object({
  doctorid: Joi.number().integer().required(),
  departmentId: Joi.number().integer().optional(),
  date: Joi.date().iso().required(),
  time: Joi.string().required(),
  reason: Joi.string().min(3).required(),
  notes: Joi.string().optional().allow("", null),
});

const departmentSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
});

const medicationSchema = Joi.object({
  sku: Joi.string().min(3).max(50).required(),
  barcode: Joi.string().min(3).max(50).required(),
  name: Joi.string().min(2).max(100).required(),
  activeIngredientId: Joi.number().integer().required(),
});

const batchSchema = Joi.object({
  medicationId: Joi.number().integer().required(),
  batchNumber: Joi.string().min(2).max(50).required(),
  expiryDate: Joi.date().iso().required(),
  quantity: Joi.number().integer().min(0).required(),
});

const invoiceSchema = Joi.object({
  patientId: Joi.number().integer().optional(),
  totalAmount: Joi.number().min(0).optional(),
  status: Joi.string().valid("open", "closed", "refunded").optional(),
});

const dispenseSchema = Joi.object({
  patientId: Joi.number().integer().required(),
  medicationId: Joi.number().integer().required(),
  quantityRequested: Joi.number().integer().min(1).required(),
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const errorMessage = error.details.map((detail) => detail.message).join(", ");
      return res.status(400).json({ message: "Validation Error", errors: errorMessage });
    }
    next();
  };
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  doctorSchema,
  bookingSchema,
  departmentSchema,
  medicationSchema,
  batchSchema,
  invoiceSchema,
  dispenseSchema,
};
