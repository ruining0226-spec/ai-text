import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { articles } from "@/data/articles";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function LatestArticles() {
  return (
    <Section className="bg-industrial-black">
      <SectionTitle
        eyebrow="Latest articles"
        title="Technical content for compressor selection and plant operation"
        description="Blog content supports SEO and gives engineers practical reasons to trust the supplier."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {articles.map((article, index) => (
          <Reveal key={article.slug} delay={index * 0.08}>
            <Link
              href={`/blog/${article.slug}`}
              className="block rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-industrial-yellow/60"
            >
              <div className="mb-5 flex items-center gap-2 text-xs text-slate-400">
                <CalendarDays className="h-4 w-4 text-industrial-yellow" />
                {article.date}
              </div>
              <h3 className="text-xl font-semibold text-white">{article.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {article.excerpt}
              </p>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
