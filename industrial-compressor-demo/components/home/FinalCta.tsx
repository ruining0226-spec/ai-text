import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";

export function FinalCta() {
  return (
    <Section className="bg-[#0d2135]">
      <div className="rounded-lg border border-white/10 bg-industrial-black/80 p-8 sm:p-10 lg:flex lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-industrial-yellow">
            Project inquiry
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Send your air demand, pressure, and industry requirement.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Our team will prepare a compressor configuration for your factory,
            distributor project, or OEM requirement.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0">
          <Button href="/contact">Get a Quote</Button>
          <Button href="https://wa.me/1234567890" variant="secondary">
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </Button>
        </div>
      </div>
    </Section>
  );
}
