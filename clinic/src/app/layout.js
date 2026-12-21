import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import i18n, { setLanguage } from "@/config/i18n";
import { AuthProvider } from "@/context/AuthContext";
import { useEffect } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Clinic Management System",
  description: "Comprehensive healthcare platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const savedLang = typeof window !== "undefined" ? localStorage.getItem("language") : null;
    if (savedLang) {
      setLanguage(savedLang);
    }
    document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = savedLang || "en";
  }, []);

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
