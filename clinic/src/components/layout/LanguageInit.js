"use client";

import { useEffect } from "react";
import { setLanguage } from "@/config/i18n";

export default function LanguageInit({ children }) {
  useEffect(() => {
    const savedLang = typeof window !== "undefined" ? localStorage.getItem("language") : null;
    const initialLang = savedLang || "en";
    setLanguage(initialLang);
  }, []);

  return <>{children}</>;
}
