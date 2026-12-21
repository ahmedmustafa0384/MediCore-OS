"use client";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "@/locales/en/en.json";
import arCommon from "@/locales/ar/ar.json";
import enDashboard from "@/locales/en/dashboard.json";
import arDashboard from "@/locales/ar/dashboard.json";

i18next.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      dashboard: enDashboard,
    },
    ar: {
      common: arCommon,
      dashboard: arDashboard,
    },
  },
  lng: typeof window !== "undefined" ? localStorage.getItem("language") || "en" : "en",
  fallbackLng: "en",
  ns: ["common", "dashboard"],
  defaultNS: "common",
  interpolation: {
    escapeValue: false,
  },
});

export const setLanguage = (lng) => {
  i18next.changeLanguage(lng);
  if (typeof window !== "undefined") {
    localStorage.setItem("language", lng);
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lng;
  }
};

export default i18next;