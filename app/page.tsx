import { AppShell } from "@/components/AppShell";
import { LinkButton } from "@/components/PrimaryButton";

const previewCards = [
  {
    name: "青木生长者",
    element: "木",
    text: "慢慢生长，也会抵达自己的森林。",
    color: "border-[#3a7965]/35 bg-[#3a7965]/10"
  },
  {
    name: "炽土行动者",
    element: "火土",
    text: "热情落地，行动会把答案带出来。",
    color: "border-[#9b231f]/35 bg-[#9b231f]/10"
  },
  {
    name: "冷泉谋略者",
    element: "金水",
    text: "冷静看局，也别忘了让世界看见你。",
    color: "border-[#405f7a]/35 bg-[#405f7a]/10"
  }
];

export default function HomePage() {
  return (
    <AppShell>
      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[1fr_0.98fr] lg:py-12">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-[#7e5b2c]/20 bg-[#fffaf0]/70 px-4 py-2 text-sm text-[#7e5b2c]">
            <span className="h-2 w-2 rounded-full bg-[#9b231f]" />
            已有 12,846 人抽取了自己的本命签
          </div>
          <h1 className="text-5xl font-semibold leading-tight tracking-normal text-[#1f1b17] sm:text-7xl">
            命格卡片生成器
          </h1>
          <p className="mt-5 max-w-xl text-xl leading-9 text-[#554535]">
            一张出生信息，抽取你的本命签、五行气质与人生关键词
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <LinkButton href="/form" className="w-full sm:w-auto">
              抽取我的命格卡
            </LinkButton>
            <p className="text-sm text-[#7e5b2c]">传统文化娱乐测试，不做绝对预测</p>
          </div>
        </div>

        <div className="relative min-h-[500px]">
          <div className="absolute right-4 top-2 hidden h-28 w-28 rotate-12 rounded-full border border-[#9b231f]/40 text-[#9b231f]/50 sm:grid sm:place-items-center">
            <span className="text-2xl font-semibold tracking-[0.2em]">本命</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {previewCards.map((card, index) => (
              <article
                key={card.name}
                className={`ming-card draw-card rounded-[28px] p-5 ${card.color}`}
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-[0.28em] text-[#7e5b2c]">命格预览</p>
                    <h2 className="mt-3 text-2xl font-semibold text-[#1f1b17]">{card.name}</h2>
                    <p className="mt-3 text-sm leading-6 text-[#554535]">{card.text}</p>
                  </div>
                  <div className="seal h-16 w-16 shrink-0 text-lg font-semibold">{card.element}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
