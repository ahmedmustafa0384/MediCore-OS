"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import Button from "@/components/ui/Button";
import SearchableTable from "@/components/ui/SearchableTable";
import SkeletonLoader from "@/components/ui/SkeletonLoader";
import ErrorAlert from "@/components/ui/ErrorAlert";
import api, { getApiErrorMessage } from "@/api/api";

function PatientPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("patient");
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasRole("user")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [bookings, rx] = await Promise.all([
        api.get("/booking"),
        api.get("/prescription"),
      ]);
      setAppointments(bookings.data || []);
      setPrescriptions(rx.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }

  const apptColumns = [
    { key: "doctorid", label: t("reception.doctor") },
    { key: "date", label: t("reception.date") },
    { key: "time", label: t("reception.time") },
    { key: "state", label: t("reception.status") },
  ];

  const rxColumns = [
    { key: "medicationName", label: t("doctor.medication") },
    { key: "dosage", label: t("doctor.dosage") },
    { key: "id", label: t("billing.status") },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-primary">{t("patient.portal")}</h1>
        <Button variant="outline" onClick={() => loadData()}>
          {t("common.search")}
        </Button>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded p-4 bg-background">
          <h2 className="text-lg font-semibold mb-4">{t("patient.my_appointments")}</h2>
          <SearchableTable
            columns={apptColumns}
            data={appointments}
            loading={loading}
            emptyMessage={t("patient.no_appointments")}
          />
        </div>

        <div className="border rounded p-4 bg-background">
          <h2 className="text-lg font-semibold mb-4">{t("patient.my_prescriptions")}</h2>
          <SearchableTable
            columns={rxColumns}
            data={prescriptions}
            loading={loading}
            emptyMessage={t("patient.no_prescriptions")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedPatientPage() {
  return (
    <ProtectedRoute roles={["user", "admin"]}>
      <PatientPage />
    </ProtectedRoute>
  );
}