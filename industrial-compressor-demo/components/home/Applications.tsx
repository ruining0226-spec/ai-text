import Image from "next/image";
import { applications } from "@/data/applications";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function Applications() {
  return (
    <Section className="bg-[#081522]">
      <SectionTitle
        eyebrow="Applications"
        title="Built for production environments where downtime is expensive"
        description="Show buyers how compressor systems support their specific industry before they send an inquiry."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        {applications.map((item, index) => (
          <Reveal key={item.title} delay={index * 0.08}>
            <article className="group overflow-hidden rounded-lg border border-white/10 bg-industrial-black/55">
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
