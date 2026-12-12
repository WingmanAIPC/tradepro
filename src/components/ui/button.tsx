"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-[background,color,box-shadow,border-color,opacity] duration-300 ease-out disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  primary:
    "bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_10px_40px_-10px_rgba(255,255,255,0.45)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.35),0_14px_50px_-8px_rgba(255,255,255,0.6)]",
  secondary: "glass text-white hover:bg-white/[0.08] hover:border-white/20",
  outline: "border border-white/15 text-white hover:border-white/35 hover:bg-white/[0.04]",
  ghost: "text-white/70 hover:bg-white/[0.06] hover:text-white",
  danger: "border border-down/30 text-down hover:bg-down/10",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3.5 text-[13px]",
  md: "h-10 px-5 text-sm",
  lg: "h-12 px-7 text-[15px]",
  icon: "h-10 w-10 text-sm",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children?: ReactNode;
};

type ButtonProps = CommonProps & Omit<ComponentProps<typeof motion.button>, keyof CommonProps>;

export function Button({ variant = "primary", size = "md", loading, icon, iconRight, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...rest}
    >
      {variant === "primary" && <Sheen />}
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </motion.button>
  );
}

type LinkButtonProps = CommonProps & {
  href: string;
  prefetch?: boolean;
  onClick?: () => void;
};

const MotionLink = motion.create(Link);

export function LinkButton({ href, variant = "primary", size = "md", icon, iconRight, className, children, prefetch, onClick }: LinkButtonProps) {
  return (
    <MotionLink
      href={href}
      prefetch={prefetch}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {variant === "primary" && <Sheen />}
      {icon}
      {children}
      {iconRight}
    </MotionLink>
  );
}

/** A soft light sweep across primary buttons on hover. */
function Sheen() {
  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-black/[0.07] to-transparent opacity-0 transition-all duration-700 ease-out group-hover/btn:left-[120%] group-hover/btn:opacity-100" />
    </span>
  );
}
