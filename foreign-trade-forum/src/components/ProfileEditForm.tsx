"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";

type ProfileFormState = {
  nickname: string;
  avatar_url: string;
  bio: string;
  role: string;
  company: string;
  industry: string;
  foreign_trade_years: string;
};

const defaultProfile: ProfileFormState = {
  nickname: "",
  avatar_url: "",
  bio: "",
  role: "外贸新人",
  company: "",
  industry: "",
  foreign_trade_years: "0"
};

export function ProfileEditForm() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState<ProfileFormState>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      if (!isSupabaseConfigured) {
        setError("还没有配置 Supabase 环境变量，请先创建 .env.local。");
        setLoading(false);
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const { data, error: profileError } = await supabase.from("profiles").select("*").eq("id", user.id).single();

      if (profileError && profileError.code !== "PGRST116") {
        setError("读取用户资料失败，请稍后再试。");
      }

      setForm({
        nickname: data?.nickname ?? user.user_metadata.nickname ?? "",
        avatar_url: data?.avatar_url ?? "",
        bio: data?.bio ?? "",
        role: data?.role ?? "外贸新人",
        company: data?.company ?? "",
        industry: data?.industry ?? "",
        foreign_trade_years: String(data?.foreign_trade_years ?? 0)
      });
      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function updateField(field: keyof ProfileFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isSupabaseConfigured) {
      setError("还没有配置 Supabase 环境变量，请先创建 .env.local。");
      return;
    }

    setSaving(true);

    const years = Number.parseInt(form.foreign_trade_years, 10);

    const { error: saveError } = await supabase.from("profiles").upsert({
      id: userId,
      nickname: form.nickname,
      avatar_url: form.avatar_url,
      bio: form.bio,
      role: form.role,
      company: form.company,
      industry: form.industry,
      foreign_trade_years: Number.isNaN(years) ? 0 : years,
      updated_at: new Date().toISOString()
    });

    setSaving(false);

    if (saveError) {
      setError("保存失败，请确认你已登录且 profiles 表权限配置正确。");
      return;
    }

    setSuccess("资料已保存。");
    router.refresh();
  }

  if (loading) {
    return <div className="rounded-lg border border-line bg-white p-6 text-sm text-muted shadow-panel">正在读取用户资料...</div>;
  }

  return (
    <form className="rounded-lg border border-line bg-white p-6 shadow-panel" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-semibold text-ink">
          昵称
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={form.nickname}
            onChange={(event) => updateField("nickname", event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          外贸身份
          <select
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={form.role}
            onChange={(event) => updateField("role", event.target.value)}
          >
            <option>外贸新人</option>
            <option>工厂业务员</option>
            <option>外贸运营</option>
            <option>SOHO</option>
            <option>独立站卖家</option>
            <option>外贸服务商</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-ink">
          头像 URL
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={form.avatar_url}
            onChange={(event) => updateField("avatar_url", event.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          公司
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={form.company}
            onChange={(event) => updateField("company", event.target.value)}
            placeholder="例如：宁波恒远五金"
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          行业
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            value={form.industry}
            onChange={(event) => updateField("industry", event.target.value)}
            placeholder="例如：机械设备外贸"
          />
        </label>
        <label className="block text-sm font-semibold text-ink">
          外贸年限
          <input
            className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
            type="number"
            min="0"
            value={form.foreign_trade_years}
            onChange={(event) => updateField("foreign_trade_years", event.target.value)}
          />
        </label>
      </div>
      <label className="mt-4 block text-sm font-semibold text-ink">
        简介
        <textarea
          className="focus-ring mt-2 w-full resize-none rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm leading-6"
          rows={5}
          value={form.bio}
          onChange={(event) => updateField("bio", event.target.value)}
          placeholder="介绍你的外贸经验、主营产品或擅长方向。"
        />
      </label>
      {error ? <div className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      {success ? <div className="mt-4 rounded-md bg-trade-50 p-3 text-sm text-trade-700">{success}</div> : null}
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="focus-ring rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {saving ? "保存中..." : "保存资料"}
        </button>
      </div>
    </form>
  );
}
