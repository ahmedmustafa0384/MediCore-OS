"use client";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

i18next.use(initReactI18next).init({
  resources: {
    en: {
      common: require("@/locales/en/en.json"),
      dashboard: require("@/locales/en/dashboard.json"),
    },
    ar: {
      common: require("@/locales/ar/ar.json"),
      dashboard: require("@/locales/ar/dashboard.json"),
    },
  },
  lng:
    typeof window !== "undefined"
      ? localStorage.getItem("language") || "en"
      : "en",
  fallbackLng: "en",
  ns: ["common", , "dashboard"],
  defaultNS: "common",
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;