const express = require("express");
const router = express.Router();
const { createInvoice, getAllInvoices, getInvoiceById, updateInvoice, deleteInvoice } = require("../controller/invoice");
const { auth, authorizeRoles } = require("../middleware/auth");
const { validate, invoiceSchema } = require("../middleware/validate");

router.post("/", auth, authorizeRoles("admin", "billing", "doctor"), validate(invoiceSchema), createInvoice);
router.get("/", auth, getAllInvoices);
router.get("/:id", auth, getInvoiceById);
router.put("/:id", auth, authorizeRoles("admin", "billing"), validate(invoiceSchema), updateInvoice);
router.delete("/:id", auth, authorizeRoles("admin"), deleteInvoice);

module.exports = router;
