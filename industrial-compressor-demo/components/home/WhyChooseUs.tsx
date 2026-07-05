import { CheckCircle2 } from "lucide-react";
import { advantages } from "@/data/factory";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function WhyChooseUs() {
  return (
    <Section className="bg-industrial-black">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionTitle
          eyebrow="Why choose us"
          title="Engineer-friendly support from quotation to commissioning"
          description="The homepage keeps inquiry intent clear: technical fit, export capability, and fast response are visible before the contact form."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {advantages.map((item, index) => (
            <Reveal key={item} delay={index * 0.06}>
              <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
                <CheckCircle2 className="mb-4 h-6 w-6 text-industrial-yellow" />
                <h3 className="text-base font-semibold text-white">{item}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Clear project communication, testable claims, and practical
                  documentation for international buyers.
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
