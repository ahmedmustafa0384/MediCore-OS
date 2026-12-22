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

function ReceptionPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("reception");
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ patientId: "", doctorId: "", departmentId: "", date: "", time: "", reason: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!hasRole("RECEPTIONIST") && !hasRole("ADMIN")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [docs, depts] = await Promise.all([
        api.get("/user/doctors"),
        api.get("/departments"),
      ]);
      setDoctors(docs.data?.data || docs.data || []);
      setDepartments(depts.data || []);
      setAppointments([]);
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
      await api.post("/booking", {
        doctorid: Number(form.doctorId),
        departmentId: form.departmentId ? Number(form.departmentId) : undefined,
        date: form.date,
        time: form.time,
        reason: form.reason,
      }, {
        headers: { "Idempotency-Key": createIdempotencyKey("booking") },
      });
      setSuccess(t("reception.book_success"));
      setForm({ patientId: "", doctorId: "", departmentId: "", date: "", time: "", reason: "" });
      loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, t("reception.double_booking_error")));
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { key: "patientName", label: t("reception.patient_name") },
    { key: "doctorName", label: t("reception.doctor") },
    { key: "date", label: t("reception.date") },
    { key: "time", label: t("reception.time") },
    { key: "status", label: t("reception.status") },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">{t("reception.title")}</h1>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}
      {success && (
        <div className="bg-success text-white p-3 rounded mb-4">{success}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-background border rounded p-4">
          <h2 className="text-lg font-semibold mb-4">{t("reception.book_appointment")}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label={t("reception.patient_name")}
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              required
            />
            <Select
              label={t("reception.doctor")}
              options={doctors.map((d) => ({ value: d.id, label: d.name }))}
              value={form.doctorId}
              onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
              required
            />
            <Select
              label={t("admin.departments")}
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
              required
            />
            <Input
              label={t("reception.date")}
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
            <Input
              label={t("reception.time")}
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              required
            />
            <Input
              label={t("reception.reason")}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            />
            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? t("common.loading") : t("reception.book_appointment")}
            </Button>
          </form>
        </div>

        <div className="border rounded p-4 bg-background col-span-2">
          <h2 className="text-lg font-semibold mb-4">{t("reception.all_appointments")}</h2>
          <SearchableTable
            columns={columns}
            data={appointments}
            loading={loading}
            emptyMessage={t("patient.no_appointments")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedReceptionPage() {
  return (
    <ProtectedRoute roles={["admin", "receptionist", "user"]}>
      <ReceptionPage />
    </ProtectedRoute>
  );
}