import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { navigation } from "@/data/navigation";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050b14] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-industrial-yellow text-sm font-black text-industrial-black">
              AC
            </span>
            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-white">
              AirCore
            </span>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-400">
            Industrial air compressor systems for manufacturers, contractors,
            and global engineering distributors.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white">Navigation</h3>
          <div className="grid gap-3 text-sm text-slate-400">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white">Inquiry</h3>
          <div className="grid gap-3 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-industrial-yellow" />
              sales@aircore-demo.com
            </span>
            <span className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-industrial-yellow" />
              WhatsApp: +1 234 567 890
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-industrial-yellow" />
              Global export support
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
