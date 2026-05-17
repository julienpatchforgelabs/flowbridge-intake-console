import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-ink)] text-white shadow-[0_16px_40px_rgba(15,23,42,0.18)] hover:bg-[var(--color-ink-2)]",
  secondary:
    "bg-white text-[var(--color-ink)] ring-1 ring-black/10 hover:bg-slate-50",
  ghost: "bg-transparent text-[var(--color-ink)] hover:bg-white/70",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

export function Button({
  className,
  children,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-2xl px-4 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
