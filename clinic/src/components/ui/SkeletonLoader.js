"use client";

export default function SkeletonLoader({ className = "", height = "1rem", width = "100%" }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ height, width }}
    />
  );
}