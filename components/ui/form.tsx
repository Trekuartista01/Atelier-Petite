"use client";

import { useId, useState } from "react";
import { PiEyeLight, PiEyeSlashLight, PiCaretDownLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { RollText } from "@/components/ui/RollText";

/*
 * Form primitives: always a visible <label>, errors linked via aria-describedby,
 * aria-invalid on error. Works with react-hook-form's register() (React 19 ref-as-prop).
 */

const control =
  "h-12 w-full border bg-brand-cream px-4 text-[1.25rem] text-brand-burgundy placeholder:text-brand-mauve/70 transition-colors duration-300 focus:border-brand-burgundy focus:outline-none focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-brand-burgundy disabled:opacity-50";

const borderFor = (error?: string) => (error ? "border-brand-mauve" : "border-brand-burgundy/30 hover:border-brand-burgundy/60");

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}

function FieldShell({ id, label, error, hint, optional, children, className = "" }: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[1.25rem]">
        {label}
        {optional && <span className="ml-1 text-brand-mauve">({sq.common.optional})</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[1rem] text-brand-mauve">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[1.25rem] text-brand-mauve" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

type InputProps = Omit<React.ComponentProps<"input">, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  wrapperClassName?: string;
};

export function TextField({ label, error, hint, optional, wrapperClassName, className = "", ...props }: InputProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={wrapperClassName}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${control} ${borderFor(error)} ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

export function PasswordField({ label, error, hint, wrapperClassName, className = "", ...props }: Omit<InputProps, "type" | "optional">) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={wrapperClassName}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${control} ${borderFor(error)} pr-12 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((x) => !x)}
          aria-label={visible ? sq.auth.hidePassword : sq.auth.showPassword}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-brand-mauve hover:text-brand-burgundy"
        >
          {visible ? <PiEyeSlashLight className="h-5 w-5" aria-hidden /> : <PiEyeLight className="h-5 w-5" aria-hidden />}
        </button>
      </div>
    </FieldShell>
  );
}

type SelectProps = Omit<React.ComponentProps<"select">, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  /** Plain strings (value = label) or { value, label } pairs. */
  options: readonly (string | { value: string; label: string })[];
  placeholder?: string;
  wrapperClassName?: string;
};

export function SelectField({ label, error, hint, options, placeholder, wrapperClassName, className = "", ...props }: SelectProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} className={wrapperClassName}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${control} ${borderFor(error)} cursor-pointer appearance-none pr-10 ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => {
            const { value, label: text } = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <PiCaretDownLight className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2" aria-hidden />
      </div>
    </FieldShell>
  );
}

type TextareaProps = Omit<React.ComponentProps<"textarea">, "id"> & {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  wrapperClassName?: string;
};

export function TextareaField({ label, error, hint, optional, wrapperClassName, className = "", ...props }: TextareaProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={wrapperClassName}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${control} ${borderFor(error)} h-auto min-h-28 py-3 ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

type CheckboxProps = Omit<React.ComponentProps<"input">, "id" | "type"> & {
  label: React.ReactNode;
  error?: string;
};

export function CheckboxField({ label, error, className = "", ...props }: CheckboxProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[1.25rem] leading-snug">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0 cursor-pointer accent-brand-burgundy"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 pl-8 text-[1.25rem] text-brand-mauve" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({
  children,
  pending,
  className = "",
  ...props
}: React.ComponentProps<"button"> & { pending?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending || props.disabled}
      aria-busy={pending || undefined}
      className={`group label h-12 bg-brand-burgundy px-8 font-semibold text-brand-cream transition-colors duration-500 hover:bg-brand-mauve disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {pending ? <RollText text={sq.common.loading} /> : typeof children === "string" ? <RollText text={children} /> : children}
    </button>
  );
}

/** Small brand-tinted notice (success / form-level error). */
export function FormNotice({ tone = "info", children }: { tone?: "info" | "error"; children: React.ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`px-4 py-3 text-[1rem] ${tone === "error" ? "bg-brand-pink/60" : "bg-brand-blush"}`}>
      {children}
    </p>
  );
}

/** Simulated network latency for UI-only submits (Milestone 1). */
export const fakeLatency = (ms = 500) => new Promise((r) => setTimeout(r, ms));
