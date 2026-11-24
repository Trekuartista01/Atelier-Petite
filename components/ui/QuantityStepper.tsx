"use client";

import { PiMinusLight, PiPlusLight } from "react-icons/pi";
import { sq } from "@/content/sq";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** Accessible name for the group, e.g. "Sasia për Fustan …". */
  label?: string;
  size?: "md" | "sm";
}

export function QuantityStepper({ value, min = 1, max, onChange, disabled, label = sq.product.quantity, size = "md" }: QuantityStepperProps) {
  const h = size === "md" ? "h-12" : "h-9";
  const w = size === "md" ? "w-11" : "w-9";
  return (
    <div className={`flex ${h} shrink-0 items-center border border-brand-burgundy/25`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={sq.product.decrease}
        className={`flex h-full ${w} items-center justify-center disabled:opacity-30`}
      >
        <PiMinusLight className="h-4 w-4" aria-hidden />
      </button>
      <output className="w-7 text-center text-[0.9375rem]" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={sq.product.increase}
        title={!disabled && value >= max ? sq.cart.maxReached : undefined}
        className={`flex h-full ${w} items-center justify-center disabled:opacity-30`}
      >
        <PiPlusLight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
