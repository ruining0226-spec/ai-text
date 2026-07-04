"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

function getRegisterErrorMessage(message: string) {
  if (message.includes("User already registered")) return "该邮箱已经注册，请直接登录。";
  if (message.includes("Password")) return "密码不符合要求，请至少输入 6 位。";
  if (message.includes("rate limit")) return "请求太频繁，请稍后再试。";
  return "注册失败，请稍后再试。";
}

export function RegisterForm() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!isSupabaseConfigured) {
      setError("还没有配置 Supabase 环境变量，请先创建 .env.local。");
      return;
    }

    if (password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }

    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nickname
        }
      }
    });

    if (signUpError || !data.user) {
      setLoading(false);
      setError(getRegisterErrorMessage(signUpError?.message ?? ""));
      return;
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: data.user.id,
      nickname,
      avatar_url: "",
      bio: "",
      role: "外贸新人",
      company: "",
      industry: "",
      foreign_trade_years: 0,
      updated_at: new Date().toISOString()
    });

    setLoading(false);

    if (profileError) {
      setError("账号已创建，但用户资料保存失败。请确认 profiles 表和 RLS 策略已创建。");
      return;
    }

    router.push("/profile/edit");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-6 shadow-panel">
      <h1 className="text-2xl font-bold text-ink">注册外贸圈</h1>
      <p className="mt-2 text-sm leading-6 text-muted">创建账号后即可发布动态、关注同行和收藏实战经验。</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-ink">
          昵称
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            placeholder="例如：Mia 独立站笔记"
            required
          />
        </label>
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
            placeholder="至少 6 位"
            required
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          确认密码
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="请再次输入密码"
            required
          />
        </label>
        {error ? <div className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
        <button
          type="submit"
          disabled={loading}
          className="focus-ring w-full rounded-md bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "注册中..." : "注册"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted">
        已有账号？
        <Link href="/login" className="font-semibold text-brand-700 hover:text-brand-600">
          去登录
        </Link>
      </p>
    </div>
  );
}
