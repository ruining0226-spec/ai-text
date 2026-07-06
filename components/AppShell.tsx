import Link from "next/link";
import type { ReactNode } from "react";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <main className="paper-scene min-h-screen overflow-hidden">
      <div className="cloud-wash" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-8">
        <header className="flex items-center justify-between gap-4 py-2">
          <Link href="/" className="text-base font-semibold tracking-[0.18em] text-[#1f1b17] sm:text-lg">
            命格卡片生成器
          </Link>
          <span className="rounded-full border border-[#9b231f]/20 bg-[#fffaf0]/70 px-3 py-1 text-xs text-[#9b231f]">
            传统文化娱乐抽卡
          </span>
        </header>
        {children}
      </div>
    </main>
  );
}
