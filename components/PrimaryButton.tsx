import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

export function PrimaryButton({ children, className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-[#9b231f] px-7 py-3 font-semibold text-[#fffaf0] shadow-[0_16px_34px_rgba(155,35,31,0.24)] transition hover:bg-[#7f1d1a] focus:outline-none focus:ring-4 focus:ring-[#9b231f]/20 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

type LinkButtonProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function LinkButton({ href, children, className = "" }: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-[#9b231f] px-7 py-3 font-semibold text-[#fffaf0] shadow-[0_16px_34px_rgba(155,35,31,0.24)] transition hover:bg-[#7f1d1a] focus:outline-none focus:ring-4 focus:ring-[#9b231f]/20 ${className}`}
    >
      {children}
    </Link>
  );
}
