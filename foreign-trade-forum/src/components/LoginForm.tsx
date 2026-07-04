"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

function getAuthErrorMessage(message: string) {
  if (message.includes("Invalid login credentials")) return "邮箱或密码不正确，请检查后再试。";
  if (message.includes("Email not confirmed")) return "邮箱还没有完成验证，请先前往邮箱确认。";
  return "登录失败，请稍后再试。";
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!isSupabaseConfigured) {
      setError("还没有配置 Supabase 环境变量，请先创建 .env.local。");
      return;
    }

    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setLoading(false);

    if (signInError) {
      setError(getAuthErrorMessage(signInError.message));
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-6 shadow-panel">
      <h1 className="text-2xl font-bold text-ink">登录外贸圈</h1>
      <p className="mt-2 text-sm leading-6 text-muted">继续查看关注动态、收藏帖子和参与讨论。</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-ink">
          邮箱
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            required
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          密码
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="请输入密码"
            required
          />
        </label>
        {error ? <div className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        <button
          type="submit"
          disabled={loading}
          className="focus-ring w-full rounded-md bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "登录中..." : "登录"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        还没有账号？
        <Link href="/register" className="font-semibold text-brand-700 hover:text-brand-600">
          去注册
        </Link>
      </p>
    </div>
  );
}
