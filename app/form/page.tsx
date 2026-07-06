"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FateLoading } from "@/components/FateLoading";
import { PrimaryButton } from "@/components/PrimaryButton";
import { hourBranches, type HourBranch } from "@/lib/wuxing";

const loadingSteps = [
  "正在校准出生时辰……",
  "正在点亮五行能量……",
  "正在抽取你的本命签……",
  "命格卡即将显现……"
];

export default function FormPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [gender, setGender] = useState("private");
  const [birthDate, setBirthDate] = useState("1996-06-18");
  const [hourBranch, setHourBranch] = useState<HourBranch>("wu");
  const [isDrawing, setIsDrawing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const dateLimit = useMemo(() => new Date().toISOString().slice(0, 10), []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsDrawing(true);
    setStepIndex(0);

    const params = new URLSearchParams({
      gender,
      birthDate,
      hourBranch
    });

    if (name.trim()) {
      params.set("name", name.trim());
    }

    loadingSteps.forEach((_, index) => {
      window.setTimeout(() => setStepIndex(index), index * 620);
    });

    window.setTimeout(() => {
      router.push(`/result?${params.toString()}`);
    }, loadingSteps.length * 620 + 300);
  }

  return (
    <AppShell>
      <section className="mx-auto grid w-full max-w-5xl flex-1 content-center py-8">
        {isDrawing ? (
          <FateLoading step={loadingSteps[stepIndex]} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
            <div className="ink-card relative overflow-hidden p-6 sm:p-8">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full border border-[#9b231f]/30" />
              <p className="mb-3 text-sm tracking-[0.24em] text-[#9b231f]">DRAW YOUR CARD</p>
              <h1 className="text-4xl font-semibold leading-tight text-[#1f1b17] sm:text-5xl">留下你的出生坐标</h1>
              <p className="mt-5 leading-8 text-[#554535]">
                出生年月日与时辰，会生成你的五行能量底色。我们会把它整理成一张适合截图分享的命格签。
              </p>
              <div className="gold-line my-8 h-px" />
              <div className="ming-card rounded-[26px] p-5">
                <p className="text-sm text-[#7e5b2c]">今日签筒已开启</p>
                <p className="mt-3 text-2xl font-semibold text-[#1f1b17]">输入信息后，请出你的本命签</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="ink-card grid gap-6 p-5 sm:p-8">
              <div>
                <label className="label" htmlFor="name">
                  姓名/昵称，可选
                </label>
                <input
                  id="name"
                  className="field"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="比如：小满"
                />
              </div>

              <div>
                <span className="label">性别</span>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["male", "男"],
                    ["female", "女"],
                    ["private", "不透露"]
                  ].map(([value, label]) => (
                    <label
                      key={value}
                      className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition sm:text-base ${
                        gender === value
                          ? "border-[#9b231f] bg-[#9b231f]/10 text-[#9b231f]"
                          : "border-[#7e5b2c]/20 bg-[#fffdf8]/70 text-[#554535] hover:border-[#9b231f]/40"
                      }`}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="gender"
                        value={value}
                        checked={gender === value}
                        onChange={(event) => setGender(event.target.value)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="label" htmlFor="birthDate">
                    出生日期
                  </label>
                  <input
                    id="birthDate"
                    className="field"
                    type="date"
                    max={dateLimit}
                    value={birthDate}
                    onChange={(event) => setBirthDate(event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="hourBranch">
                    出生时辰
                  </label>
                  <select
                    id="hourBranch"
                    className="field"
                    value={hourBranch}
                    onChange={(event) => setHourBranch(event.target.value as HourBranch)}
                  >
                    {hourBranches.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <PrimaryButton type="submit" className="mt-2 w-full">
                请出我的本命签
              </PrimaryButton>
            </form>
          </div>
        )}
      </section>
    </AppShell>
  );
}
