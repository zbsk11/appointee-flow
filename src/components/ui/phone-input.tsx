import * as React from "react";
import { PHONE_CODES } from "@/lib/region-config";
import { cn } from "@/lib/utils";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  placeholder?: string;
  error?: boolean;
  className?: string;
  disabled?: boolean;
}

export function PhoneInput({
  value,
  onChange,
  countryCode,
  onCountryCodeChange,
  placeholder = "1234567890",
  error = false,
  className,
  disabled = false,
}: PhoneInputProps) {
  return (
    <div
      className={cn(
        "flex h-14 border-2 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        error && "border-destructive",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <select
        value={countryCode}
        onChange={(e) => onCountryCodeChange(e.target.value)}
        disabled={disabled}
        className="w-24 px-2 bg-background border-r-2 text-sm font-medium focus:outline-none cursor-pointer disabled:cursor-not-allowed"
      >
        {PHONE_CODES.map((phone) => (
          <option key={phone.code} value={phone.code}>
            {phone.label}
          </option>
        ))}
      </select>
      <input
        type="tel"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="flex-1 px-4 text-base bg-background focus:outline-none placeholder:text-muted-foreground/40 disabled:cursor-not-allowed"
      />
    </div>
  );
}
