"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import SearchableTable from "@/components/ui/SearchableTable";
import SkeletonLoader from "@/components/ui/SkeletonLoader";
import ErrorAlert from "@/components/ui/ErrorAlert";
import api, { getApiErrorMessage } from "@/api/api";

function AdminPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("admin");
  const [auditLogs, setAuditLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasRole("ADMIN")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [logs, usrs] = await Promise.all([
        api.get("/audit-log"),
        api.get("/user/getallusers"),
      ]);
      setAuditLogs(logs.data?.auditLogs || logs.data || []);
      setUsers(usrs.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }

  const logColumns = [
    { key: "userName", label: t("admin.changed_by") },
    { key: "action", label: t("admin.action") },
    { key: "entityType", label: t("admin.entity") },
    { key: "entityId", label: t("admin.entity_id") },
    { key: "createdAt", label: t("admin.timestamp") },
  ];

  const userColumns = [
    { key: "name", label: t("contact.name") },
    { key: "email", label: t("auth.email") },
    { key: "role", label: t("auth.role") },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">{t("admin.title")}</h1>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border rounded p-4 bg-background">
          <h2 className="text-lg font-semibold mb-4">{t("admin.audit_logs")}</h2>
          <SearchableTable
            columns={logColumns}
            data={auditLogs}
            loading={loading}
            emptyMessage={t("common.loading")}
          />
        </div>

        <div className="border rounded p-4 bg-background">
          <h2 className="text-lg font-semibold mb-4">{t("admin.users")}</h2>
          <SearchableTable
            columns={userColumns}
            data={users}
            loading={loading}
            emptyMessage={t("common.loading")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ProtectedAdminPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminPage />
    </ProtectedRoute>
  );
}