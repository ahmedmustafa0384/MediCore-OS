"use client";

export default function LoadingSpinner({ className = "" }) {
  return (
    <div
      className={`flex h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin ${className}`}
      role="status"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}