const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().pattern(/^\d{10,15}$/).required(),
  address: Joi.string().required(),
  gender: Joi.string().valid("male", "female").required(),
  birthday: Joi.date().optional(),
  medical_history: Joi.string().optional(),
  departmentId: Joi.number().integer().optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const doctorSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().pattern(/^\d{10,15}$/).required(),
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
};
