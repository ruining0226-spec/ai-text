"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, PenSquare, Search } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

export function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    if (!isSupabaseConfigured) return;

    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 text-lg font-bold text-ink">
          外贸圈
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium text-muted md:flex">
          <Link href="/topics" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-ink">
            话题
          </Link>
          <Link href="/search" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-ink">
            搜索
          </Link>
          <Link href="/admin" className="rounded-md px-3 py-2 hover:bg-slate-100 hover:text-ink">
            管理后台
          </Link>
        </nav>
        <div className="ml-auto hidden min-w-0 max-w-md flex-1 items-center rounded-md border border-line bg-slate-50 px-3 py-2 lg:flex">
          <Search className="mr-2 h-4 w-4 text-muted" aria-hidden="true" />
          <input className="w-full bg-transparent text-sm outline-none" placeholder="搜索客户开发、报价、SEO..." />
        </div>
        <Link
          href="/post/create"
          className="focus-ring inline-flex h-10 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <PenSquare className="h-4 w-4" aria-hidden="true" />
          发布
        </Link>
        <button className="focus-ring hidden h-10 w-10 place-items-center rounded-md border border-line bg-white text-muted hover:text-ink sm:grid">
          <Bell className="h-4 w-4" aria-hidden="true" />
        </button>
        {loading ? (
          <span className="text-sm text-muted">加载中</span>
        ) : user ? (
          <div className="flex items-center gap-3">
            <Link href="/profile/edit" className="hidden text-sm font-semibold text-brand-700 hover:text-brand-600 sm:inline">
              个人资料
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="text-sm font-semibold text-slate-700 hover:text-brand-700 disabled:text-muted"
            >
              {signingOut ? "退出中" : "退出"}
            </button>
          </div>
        ) : (
          <Link href="/login" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
            登录
          </Link>
        )}
      </div>
    </header>
  );
}
