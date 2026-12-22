"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function UnauthorizedPage() {
  const { t } = useTranslation("auth");

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold mb-3">403</h1>
        <p className="mb-6">{t("forbidden")}</p>
        <Link className="text-primary underline" href="/">
          {t("back") || "Back"}
        </Link>
      </div>
    </main>
  );
}
