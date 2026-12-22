"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import SearchableTable from "@/components/ui/SearchableTable";
import SkeletonLoader from "@/components/ui/SkeletonLoader";
import ErrorAlert from "@/components/ui/ErrorAlert";
import api, { createIdempotencyKey, getApiErrorMessage } from "@/api/api";

function PharmacyPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("pharmacy");
  const [medications, setMedications] = useState([]);
  const [batches, setBatches] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [form, setForm] = useState({ patientId: "", medicationId: "", batchId: "", quantity: "" });
  const [loading, setLoading] = useState(true);
  const [dispensing, setDispensing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!hasRole("PHARMACIST")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [meds, bchs, rx] = await Promise.all([
        api.get("/medication/medications"),
        api.get("/medication/batches"),
        api.get("/prescription"),
      ]);
      setMedications(meds.data || []);
      setBatches(bchs.data || []);
      setPrescriptions(rx.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }

  async function handleDispense(e) {
    e.preventDefault();
    setError("");
    setDispensing(true);
    try {
      await api.post("/dispense/dispense", {
        patientId: Number(form.patientId),
        medicationId: Number(form.batchId),
        quantityRequested: Number(form.quantity),
      }, {
        headers: { "Idempotency-Key": createIdempotencyKey("dispense") },
      });
      setSuccess(t("pharmacy.dispense_success"));
      setForm({ patientId: "", medicationId: "", batchId: "", quantity: "" });
      loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, t("pharmacy.allergy_warning")));
    } finally {
      setDispensing(false);
    }
  }

  const medColumns = [
    { key: "name", label: t("pharmacy.medications") },
    { key: "sku", label: t("pharmacy.sku") },
    { key: "batchNumber", label: t("pharmacy.batch_number") },
    { key: "expiryDate", label: t("pharmacy.expiry_date") },
    { key: "availableQuantity", label: t("pharmacy.available") },
  ];

  const rxColumns = [
    { key: "patientName", label: t("billing.patient") },
    { key: "medicationName", label: t("pharmacy.medications") },
    { key: "dosage", label: t("doctor.dosage") },
    { key: "status", label: t("billing.status") },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">{t("pharmacy.title")}</h1>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}
      {success && (
        <div className="bg-success text-white p-3 rounded mb-4">{success}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-background border rounded p-4">
          <h2 className="text-lg font-semibold mb-4">{t("pharmacy.dispense")}</h2>
          <form onSubmit={handleDispense} className="space-y-3">
            <Input
              label={t("billing.patient")}
              type="number"
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              required
            />
            <Select
              label={t("pharmacy.medications")}
              options={medications.map((m) => ({ value: m.id, label: m.name }))}
              value={form.medicationId}
              onChange={(e) => setForm({ ...form, medicationId: e.target.value })}
              required
            />
            <Select
              label={t("pharmacy.batch_number")}
              options={batches.map((b) => ({ value: b.id, label: `${b.batchNumber} (exp: ${b.expiryDate})` }))}
              value={form.batchId}
              onChange={(e) => setForm({ ...form, batchId: e.target.value })}
              required
            />
            <Input
              label={t("pharmacy.quantity")}
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
            <Button type="submit" variant="primary" className="w-full" disabled={dispensing}>
              {dispensing ? t("common.loading") : t("pharmacy.dispense")}
            </Button>
          </form>
        </div>

        <div className="border rounded p-4 bg-background col-span-2">
          <h2 className="text-lg font-semibold mb-4">{t("pharmacy.batches")}</h2>
          <SearchableTable
            columns={medColumns}
            data={batches}
            loading={loading}
            emptyMessage={t("common.loading")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedPharmacyPage() {
  return (
    <ProtectedRoute roles={["admin", "pharmacist"]}>
      <PharmacyPage />
    </ProtectedRoute>
  );
}