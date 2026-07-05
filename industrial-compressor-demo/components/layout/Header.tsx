"use client";

import Link from "next/link";
import { Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { navigation } from "@/data/navigation";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-industrial-black/75 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-industrial-yellow text-sm font-black text-industrial-black">
            AC
          </span>
          <span className="text-sm font-semibold uppercase tracking-[0.18em] text-white">
            AirCore
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-slate-300 lg:flex">
          {navigation.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/contact"
            className="rounded-md border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:border-industrial-yellow"
          >
            Contact
          </Link>
          <Link
            href="https://wa.me/1234567890"
            className="inline-flex items-center gap-2 rounded-md bg-industrial-yellow px-4 py-2 text-sm font-semibold text-industrial-black hover:bg-[#ffd23d]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-md border border-white/15 text-white lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-white/10 bg-industrial-black px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-4 text-sm text-slate-200">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="https://wa.me/1234567890"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-industrial-yellow px-4 py-3 font-semibold text-industrial-black"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
