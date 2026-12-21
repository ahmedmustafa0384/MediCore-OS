"use client";

export default function Button({
  children,
  className = "",
  type = "button",
  onClick,
  variant = "primary",
  disabled = false,
}) {
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-hover",
    secondary: "bg-secondary text-white hover:bg-secondary-hover",
    outline: "border border-border bg-background hover:bg-muted",
    danger: "bg-error text-white hover:bg-error-hover",
    success: "bg-success text-white hover:bg-success-hover",
    ghost: "hover:bg-muted",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded text-sm font-medium transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}