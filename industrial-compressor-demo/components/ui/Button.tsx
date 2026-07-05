"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
};

export function Button({
  href,
  children,
  variant = "primary",
  className,
}: ButtonProps) {
  return (
    <motion.div whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.98 }}>
      <Link
        href={href}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition-colors",
          variant === "primary" &&
            "bg-industrial-yellow text-industrial-black hover:bg-[#ffd23d]",
          variant === "secondary" &&
            "border border-white/20 bg-white/10 text-white hover:border-industrial-yellow/70 hover:bg-white/15",
          variant === "ghost" && "text-white hover:bg-white/10",
          className,
        )}
      >
        {children}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </motion.div>
  );
}
