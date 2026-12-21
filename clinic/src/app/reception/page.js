"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "next-i18next";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import SearchableTable from "@/components/ui/SearchableTable";
import SkeletonLoader from "@/components/ui/SkeletonLoader";
import ErrorAlert from "@/components/ui/ErrorAlert";
import api from "@/api/api";

export default function ReceptionPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("reception");
  const   const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  [form, setForm] = useState({ patientId: "", doctorId: "", departmentId: "", date: "", time: "", notes: "" });
  [loading, setLoading] = useState(true);
  [submitting, setSubmitting] = useState(false);
  [error, setError] = useState("");
  [success, setSuccess] = useState("");

  useEffect(() => {
    if (!hasRole("RECEPTIONIST") && !hasRole("ADMIN")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [docs, depts, appts] = await Promise.all([
        api.get("/users?role=DOCTOR"),
        api.get("/departments"),
        api.get("/bookings"),
      ]);
      setDoctors(docs.data || []);
      setDepartments(depts.data || []);
      setAppointments(appts.data || []);
    } catch (err) {
      setError(err.response?.data?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/bookings", form);
      setSuccess(t("reception.book_success"));
      setForm({ patientId: "", doctorId: "", departmentId: "", date: "", time: "", notes: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("reception.double_booking_error"));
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