"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ErrorAlert from "@/components/ui/ErrorAlert";
import { getApiErrorMessage } from "@/api/api";
import { useTranslation } from "react-i18next";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useTranslation("auth");
  const { login } = useAuth();

  const redirect = "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userData = await login({ email, password });
      const roleRoutes = {
        admin: "/admin",
        doctor: "/doctor",
        pharmacist: "/pharmacy",
        billing: "/billing",
        user: "/patient",
        receptionist: "/reception",
      };
      router.push(roleRoutes[userData?.role?.toLowerCase()] || redirect);
    } catch (err) {
      setError(getApiErrorMessage(err, t("auth.invalid_credentials")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md p-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-primary">{t("auth.login")}</h1>
          <p className="text-muted-foreground">{t("auth.welcome_back") || "Welcome back"}</p>
        </div>

        <ErrorAlert message={error} onDismiss={() => setError("")} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="email"
            label={t("auth.email")}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@clinic.com"
          />
          <Input
            id="password"
            label={t("auth.password")}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? t("common.loading") : t("auth.login")}
          </Button>
        </form>
      </div>
    </div>
  );
}