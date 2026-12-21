"use client";

export default function Select({
  id,
  label,
  options,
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
        <label htmlFor={id} className="block text-sm font-medium mb-1">
          {label}
        </label>
      )}
      <select
        id={id}
        value={value || ""}
        onChange={onChange}
        required={required}
        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
          error ? "border-error" : "border-border"
        } ${className}`}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-error mt-1">{error}</p>}
    </div>
  );
}