import { factoryStats } from "@/data/factory";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function FactoryStrength() {
  return (
    <Section className="relative overflow-hidden bg-[#091827]">
      <div className="industrial-grid absolute inset-0 opacity-40" />
      <div className="relative">
        <SectionTitle
          eyebrow="Factory strength"
          title="Manufacturing capacity buyers can evaluate quickly"
          description="Use quantified factory proof points to build confidence before the first technical call."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {factoryStats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.07}>
              <div className="rounded-lg border border-white/10 bg-industrial-black/70 p-6">
                <div className="text-3xl font-semibold text-industrial-yellow">
                  {stat.value}
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
