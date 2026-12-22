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
import api, { getApiErrorMessage } from "@/api/api";

function DoctorPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("doctor");
  const [patients, setPatients] = useState([]);
  const [encounters, setEncounters] = useState([]);
  const [medications, setMedications] = useState([]);
  const [form, setForm] = useState({ patientId: "", diagnosis: "", allergies: "", medication: "", dosage: "", notes: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!hasRole("DOCTOR")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [pts, enc, meds] = await Promise.all([
        api.get("/patient"),
        api.get("/encounter"),
        api.get("/medication/medications"),
      ]);
      setPatients(pts.data || []);
      setEncounters(enc.data || []);
      setMedications(meds.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/encounter", {
        patientId: Number(form.patientId),
        encounterDate: new Date().toISOString(),
        diagnosis: form.diagnosis,
        notes: form.notes,
        chiefComplaint: form.allergies,
      });
      if (form.medication && form.dosage) {
        const medication = medications.find((item) => String(item.id) === String(form.medication));
        await api.post("/prescription", {
          patientId: Number(form.patientId),
          medicationName: medication?.name || String(form.medication),
          dosage: form.dosage,
        });
      }
      setSuccess(t("doctor.record_saved"));
      loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { key: "patientName", label: t("doctor.patient_name") },
    { key: "diagnosis", label: t("doctor.diagnosis") },
    { key: "createdAt", label: t("admin.timestamp") },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">{t("doctor.title")}</h1>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-background border rounded p-4">
          <h2 className="text-lg font-semibold mb-4">{t("doctor.save_record")}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Select
              label={t("billing.patient")}
              options={patients.map((p) => ({ value: p.id, label: p.mrn || p.name }))}
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              required
            />
            <Input
              label={t("doctor.diagnosis")}
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              required
            />
            <Input
              label={t("doctor.allergies")}
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
            />
            <Select
              label={t("doctor.medication")}
              options={medications.map((m) => ({ value: m.id, label: m.name }))}
              value={form.medication}
              onChange={(e) => setForm({ ...form, medication: e.target.value })}
            />
            <Input
              label={t("doctor.dosage")}
              value={form.dosage}
              onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            />
            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? t("common.loading") : t("common.save")}
            </Button>
          </form>
        </div>

        <div className="border rounded p-4 bg-background col-span-2">
          <h2 className="text-lg font-semibold mb-4">{t("doctor.encounters")}</h2>
          <SearchableTable
            columns={columns}
            data={encounters}
            loading={loading}
            emptyMessage={t("patient.no_records")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedDoctorPage() {
  return (
    <ProtectedRoute roles={["admin", "doctor"]}>
      <DoctorPage />
    </ProtectedRoute>
  );
}