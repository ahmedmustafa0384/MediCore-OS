"use client";

export default function Input({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  error,
  className = "",
}) {
  return (
    <div className="mb-3">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium mb-1"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder || ""}
        required={required}
        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
          error ? "border-error" : "border-border"
        } ${className}`}
      />
      {error && (
        <p className="text-xs text-error mt-1">{error}</p>
      )}
    </div>
  );
}