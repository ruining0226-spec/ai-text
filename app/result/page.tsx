"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FateLoading } from "@/components/FateLoading";
import { FoxSpirit } from "@/components/FoxSpirit";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SealBadge } from "@/components/SealBadge";
import { WuxingBars } from "@/components/WuxingBars";
import { personalityCopies } from "@/data/personality";
import {
  calculateWuxing,
  ELEMENT_LABELS,
  getOrderedElements,
  getPersonalityKey,
  type ElementKey,
  type HourBranch
} from "@/lib/wuxing";

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultFallback />}>
      <ResultContent />
    </Suspense>
  );
}

function ResultContent() {
  const searchParams = useSearchParams();
  const name = searchParams.get("name") || "你";
  const birthDate = searchParams.get("birthDate") || "1996-06-18";
  const hourBranch = (searchParams.get("hourBranch") || "wu") as HourBranch;
  const { year, month, day, displayDate } = parseBirthDate(birthDate);

  const scores = calculateWuxing({ year, month, day, hourBranch });
  const orderedElements = getOrderedElements(scores);
  const primaryElement = orderedElements[0].element;
  const secondaryElement = orderedElements[1].element;
  const personality = personalityCopies[getPersonalityKey(scores)];

  return (
    <AppShell>
      <div className="result-aura" aria-hidden="true">
        <span />
        <span />
        <span />
        <i className="paper-slip" />
        <i className="paper-slip" />
      </div>
      <section className="relative grid flex-1 gap-8 py-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="space-y-6">
          <DestinyCard
            name={name}
            displayDate={displayDate}
            personalityName={personality.name}
            primaryElement={primaryElement}
            secondaryElement={secondaryElement}
            signText={personality.signText}
            keywords={personality.keywords}
            oneLineReminder={personality.oneLineReminder}
          />

          <section className="ink-card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm tracking-[0.22em] text-[#9b231f]">ENERGY</p>
                <h2 className="mt-2 text-2xl font-semibold text-[#1f1b17]">能量构成</h2>
              </div>
              <span className="rounded-full border border-[#7e5b2c]/20 px-3 py-1 text-sm text-[#7e5b2c]">
                五行分布
              </span>
            </div>
            <WuxingBars scores={scores} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="ink-card p-5 sm:p-6">
            <p className="text-sm tracking-[0.22em] text-[#9b231f]">DETAILED READING</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#1f1b17]">你的命格细读</h2>
            <div className="mt-6 grid gap-4">
              <ReadingBlock title="性格底色" content={personality.temperament} />
              <ReadingBlock title="隐藏优势" content={personality.hiddenStrength} />
              <ReadingBlock title="容易卡住的地方" content={personality.stuckPoint} />
              <ReadingBlock title="事业路线" content={personality.career} />
              <ReadingBlock title="财富模式" content={personality.wealth} />
              <ReadingBlock title="感情模式" content={personality.relationship} />
              <ReadingBlock title="破局建议" content={personality.breakthrough} />
              <ReadingBlock title="幸运色" content={personality.luckyColors.join("、")} />
            </div>
          </section>

          <section className="ink-card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm tracking-[0.22em] text-[#9b231f]">SHARE CARD</p>
                <h2 className="mt-2 text-2xl font-semibold text-[#1f1b17]">截图分享命格卡</h2>
              </div>
              <PrimaryButton type="button" className="hidden px-5 py-2 text-sm sm:inline-flex">
                保存命格卡
              </PrimaryButton>
            </div>

            <ShareCard
              personalityName={personality.name}
              primaryElement={primaryElement}
              secondaryElement={secondaryElement}
              keywords={personality.keywords}
              oneLineReminder={personality.oneLineReminder}
            />

            <PrimaryButton type="button" className="mt-4 w-full sm:hidden">
              保存命格卡
            </PrimaryButton>
            <p className="mt-3 text-sm leading-6 text-[#7e5b2c]">第一版先完成适合截图保存的 UI，暂不生成真实图片文件。</p>
          </section>

          <div className="rounded-2xl border border-[#9b231f]/20 bg-[#9b231f]/8 p-4 text-sm leading-6 text-[#554535]">
            免责声明：本结果基于传统文化与娱乐测试生成，仅供娱乐和自我探索参考，不构成现实决策建议。
          </div>

          <Link
            href="/form"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#9b231f]/30 bg-[#fffaf0]/70 px-6 py-3 font-semibold text-[#9b231f] transition hover:bg-[#9b231f]/10 sm:w-auto"
          >
            再抽一次
          </Link>
        </div>
      </section>
    </AppShell>
  );
}

function DestinyCard({
  name,
  displayDate,
  personalityName,
  primaryElement,
  secondaryElement,
  signText,
  keywords,
  oneLineReminder
}: {
  name: string;
  displayDate: string;
  personalityName: string;
  primaryElement: ElementKey;
  secondaryElement: ElementKey;
  signText: string;
  keywords: string[];
  oneLineReminder: string;
}) {
  return (
    <section className="ming-card fate-reveal-card rounded-[32px] p-5 sm:p-8">
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm tracking-[0.24em] text-[#9b231f]">你的命格卡已显现</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-[#1f1b17] sm:text-6xl">{personalityName}</h1>
          </div>
          <SealBadge size="lg" />
        </div>

        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          <AttributePill label="主属性" value={ELEMENT_LABELS[primaryElement]} />
          <AttributePill label="副属性" value={ELEMENT_LABELS[secondaryElement]} />
          <span className="rounded-full border border-[#7e5b2c]/20 bg-[#fffaf0]/70 px-3 py-1 text-[#7e5b2c]">
            {name} · {displayDate}
          </span>
        </div>

        <div className="gold-line my-7 h-px" />

        <div className="rounded-2xl border border-[#7e5b2c]/20 bg-[#fffaf0]/72 p-5">
          <p className="text-sm tracking-[0.2em] text-[#7e5b2c]">命格签文</p>
          <p className="mt-3 text-xl leading-9 text-[#2f271f]">{signText}</p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <span key={keyword} className="rounded-full bg-[#3a7965]/10 px-3 py-1 text-sm font-medium text-[#2f6b59]">
              {keyword}
            </span>
          ))}
        </div>

        <p className="mt-6 rounded-2xl bg-[#9b231f]/10 p-4 text-base font-medium leading-7 text-[#9b231f]">
          一句话提醒：{oneLineReminder}
        </p>

        <div className="pointer-events-auto mt-5 flex justify-start sm:absolute sm:-bottom-5 sm:-left-5 sm:mt-0">
          <FoxSpirit />
        </div>
      </div>
    </section>
  );
}

function ShareCard({
  personalityName,
  primaryElement,
  secondaryElement,
  keywords,
  oneLineReminder
}: {
  personalityName: string;
  primaryElement: ElementKey;
  secondaryElement: ElementKey;
  keywords: string[];
  oneLineReminder: string;
}) {
  return (
    <div className="ming-card share-sign-card mx-auto max-w-sm rounded-[30px] p-6 text-center">
      <div className="relative">
        <div className="cloud-mark" aria-hidden="true" />
        <div className="absolute -right-4 -top-5 rotate-12">
          <SealBadge text="灵" size="sm" />
        </div>
        <div className="absolute -left-8 -top-6">
          <FoxSpirit compact />
        </div>
        <div className="mx-auto mt-6">
          <SealBadge size="md" />
        </div>
        <p className="mt-5 text-sm tracking-[0.24em] text-[#7e5b2c]">我的本命签</p>
        <h3 className="mt-3 text-3xl font-semibold text-[#1f1b17]">{personalityName}</h3>
        <div className="mt-4 flex justify-center gap-2 text-sm">
          <AttributePill label="主" value={ELEMENT_LABELS[primaryElement]} />
          <AttributePill label="副" value={ELEMENT_LABELS[secondaryElement]} />
        </div>
        <div className="gold-line my-6 h-px" />
        <div className="flex flex-wrap justify-center gap-2">
          {keywords.slice(0, 4).map((keyword) => (
            <span key={keyword} className="rounded-full bg-[#3a7965]/10 px-3 py-1 text-sm text-[#2f6b59]">
              {keyword}
            </span>
          ))}
        </div>
        <p className="mt-5 text-base font-medium leading-7 text-[#9b231f]">{oneLineReminder}</p>
      </div>
    </div>
  );
}

function AttributePill({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-full border border-[#7e5b2c]/20 bg-[#fffaf0]/80 px-3 py-1 text-[#554535]">
      {label} · <strong className="text-[#9b231f]">{value}</strong>
    </span>
  );
}

function ResultFallback() {
  return (
    <AppShell>
      <section className="grid flex-1 place-items-center py-10">
        <FateLoading step="命格卡即将显现……" />
      </section>
    </AppShell>
  );
}

function parseBirthDate(value: string) {
  const [rawYear, rawMonth, rawDay] = value.split("-").map(Number);
  const year = Number.isFinite(rawYear) ? rawYear : 1996;
  const month = Number.isFinite(rawMonth) ? rawMonth : 6;
  const day = Number.isFinite(rawDay) ? rawDay : 18;

  return {
    year,
    month,
    day,
    displayDate: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  };
}

function ReadingBlock({ title, content }: { title: string; content: string }) {
  return (
    <section className="rounded-2xl border border-[#7e5b2c]/12 bg-[#fffaf0]/62 p-4">
      <h3 className="mb-2 text-base font-semibold text-[#1f1b17]">{title}</h3>
      <p className="leading-7 text-[#554535]">{content}</p>
    </section>
  );
}
