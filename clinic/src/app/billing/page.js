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

export default function BillingPage() {
  const { user, hasRole } = useAuth();
  const { t } = useTranslation("billing");
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [claims, setClaims] = useState([]);
  const [refunds, setRefunds] = useState([]);
  [form, setForm] = useState({ patientId: "", amount: "", insuranceId: "" });
  [loading, setLoading] = useState(true);
  [submitting, setSubmitting] = useState(false);
  [error, setError] = useState("");
  [success, setSuccess] = useState("");

  useEffect(() => {
    if (!hasRole("ADMIN") && !hasRole("BILLING")) return;
    loadData();
  }, [user, hasRole]);

  async function loadData() {
    try {
      const [inv, pay, clm, ref] = await Promise.all([
        api.get("/invoices"),
        api.get("/payments"),
        api.get("/insurance-claims"),
        api.get("/refunds"),
      ]);
      setInvoices(inv.data || []);
      setPayments(pay.data || []);
      setClaims(clm.data || []);
      setRefunds(ref.data || []);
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
      await api.post("/invoices", form);
      setSuccess(t("billing.payment_success"));
      setForm({ patientId: "", amount: "", insuranceId: "" });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || t("billing.invoice_closed_error"));
    } finally {
      setSubmitting(false);
    }
  }

  const invColumns = [
    { key: "invoiceNumber", label: t("billing.invoice_id") },
    { key: "patientName", label: t("billing.patient") },
    { key: "amount", label: t("billing.amount") },
    { key: "status", label: t("billing.status") },
    { key: "isClosed", label: t("billing.closed") },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-primary mb-6">{t("billing.title")}</h1>

      {error && <ErrorAlert message={error} onDismiss={() => setError("")} />}
      {success && (
        <div className="bg-success text-white p-3 rounded mb-4">{success}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-background border rounded p-4">
          <h2 className="text-lg font-semibold mb-4">{t("billing.invoices")}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label={t("billing.patient")}
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              required
            />
            <Input
              label={t("billing.amount")}
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <Input
              label={t("billing.insurance_claims")}
              value={form.insuranceId}
              onChange={(e) => setForm({ ...form, insuranceId: e.target.value })}
            />
            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? t("common.loading") : t("common.save")}
            </Button>
          </form>
        </div>

        <div className="border rounded p-4 bg-background col-span-2">
          <h2 className="text-lg font-semibold mb-4">{t("billing.invoices")}</h2>
          <SearchableTable
            columns={invColumns}
            data={invoices}
            loading={loading}
            emptyMessage={t("common.loading")}
          />
        </div>
      </div>
    </div>
  );
}