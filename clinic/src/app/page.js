"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n, { setLanguage } from "@/config/i18n";
import { useAuth } from "@/context/AuthContext";

export default function Landing() {
  const { t, i18n: i18nInstance } = useTranslation();
  const { isAuthenticated, logout, user } = useAuth();
  const [lang, setLang] = useState(i18nInstance.language || "en");

  const toggleLanguage = () => {
    const newLang = lang === "en" ? "ar" : "en";
    setLang(newLang);
    setLanguage(newLang);
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = newLang;
  };

  useEffect(() => {
    document.title = t("landing.title");
  }, [t]);

  return (
    <main className="landing">
      <header className="landing-header">
        <div className="container flex justify-between items-center w-full">
          <h1 className="brand">{t("landing.title")}</h1>
          <div className="flex items-center gap-4">
            <button
              className="lang-toggle"
              onClick={toggleLanguage}
              aria-label={t("common.language")}
            >
              {lang === "en" ? "\u0627\u0644\u0639\u0631\u0628\u064a\u0629" : "English"}
            </button>
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{user?.name}</span>
                <button onClick={logout} className="text-sm text-error hover:underline">
                  {t("auth.logout")}
                </button>
              </div>
            ) : (
              <a href="/login" className="text-sm font-medium text-primary hover:underline">
                {t("auth.login")}
              </a>
            )}
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-content">
          <h2>{t("landing.subtitle")}</h2>
          <div className="hero-grid">
            <a href="/patient" className="card-link">
              <div className="card">
                <h3>{t("landing.patient_portal")}</h3>
                <p>{t("patient.portal")}</p>
              </div>
            </a>
            <a href="/reception" className="card-link">
              <div className="card">
                <h3>{t("landing.reception")}</h3>
                <p>{t("reception.title")}</p>
              </div>
            </a>
            <a href="/doctor" className="card-link">
              <div className="card">
                <h3>{t("landing.doctor_ehr")}</h3>
                <p>{t("doctor.title")}</p>
              </div>
            </a>
            <a href="/pharmacy" className="card-link">
              <div className="card">
                <h3>{t("landing.pharmacy")}</h3>
                <p>{t("pharmacy.title")}</p>
              </div>
            </a>
            <a href="/billing" className="card-link">
              <div className="card">
                <h3>{t("landing.billing")}</h3>
                <p>{t("billing.title")}</p>
              </div>
            </a>
            <a href="/admin" className="card-link">
              <div className="card">
                <h3>{t("landing.admin")}</h3>
                <p>{t("admin.title")}</p>
              </div>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
