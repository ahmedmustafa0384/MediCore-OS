"use client";

export default function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="bg-error text-white p-3 rounded mb-4 flex justify-between items-start">
      <span>{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="ml-2 text-white hover:opacity-80"
        >
          ✕
        </button>
      )}
    </div>
  );
}