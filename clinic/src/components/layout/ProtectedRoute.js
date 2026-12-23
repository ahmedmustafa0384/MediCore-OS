"use client";

import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";

export default function ProtectedRoute({ children, roles }) {
  const { user, token, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (roles && roles.length && !roles.map(r => r.toLowerCase()).includes(user.role?.toLowerCase())) {
      router.push("/unauthorized");
      return;
    }
  }, [loading, isAuthenticated, user, roles, router, pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="skeleton w-16 h-16 mx-auto mb-4 rounded-full" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  if (roles && roles.length && !roles.map(r => r.toLowerCase()).includes(user.role?.toLowerCase())) return null;

  return <>{children}</>;
}