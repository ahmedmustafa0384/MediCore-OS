"use client";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "@/locales/en/en.json";
import arCommon from "@/locales/ar/ar.json";
import enDashboard from "@/locales/en/dashboard.json";
import arDashboard from "@/locales/ar/dashboard.json";

const namespaces = ["common", "dashboard", "admin", "billing", "doctor", "pharmacy", "reception", "patient", "auth"];

i18next.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      dashboard: enDashboard,
      admin: enCommon,
      billing: enCommon,
      doctor: enCommon,
      pharmacy: enCommon,
      reception: enCommon,
      patient: enCommon,
      auth: enCommon,
    },
    ar: {
      common: arCommon,
      dashboard: arDashboard,
      admin: arCommon,
      billing: arCommon,
      doctor: arCommon,
      pharmacy: arCommon,
      reception: arCommon,
      patient: arCommon,
      auth: arCommon,
    },
  },
  lng: typeof window !== "undefined" ? localStorage.getItem("language") || "en" : "en",
  fallbackLng: "en",
  ns: namespaces,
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