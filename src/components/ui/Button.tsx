import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/ui/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "promo";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-festive-cta text-white shadow-sm hover:brightness-[1.06] hover:shadow-md",
  secondary: "bg-brand-50 text-brand-700 hover:bg-brand-100",
  outline: "bg-surface text-ink border border-line hover:border-brand-200 hover:bg-canvas-alt",
  ghost: "text-ink hover:bg-canvas-alt",
  danger: "bg-danger text-white hover:bg-red-700",
  promo: "bg-festive-promo text-white shadow-sm hover:brightness-[1.06]",
};
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 py-1.5 px-3 text-sm",
  md: "min-h-11 py-2.5 px-4 text-sm",
  lg: "min-h-12 py-3 px-6 text-base",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, leftIcon, rightIcon, className, children, disabled, type = "button", ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-all cursor-pointer active:scale-[0.99] motion-reduce:transform-none",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : leftIcon}
      {children}
      {rightIcon}
    </button>
  );
});

