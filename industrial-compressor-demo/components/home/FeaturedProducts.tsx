import Image from "next/image";
import Link from "next/link";
import { products } from "@/data/products";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function FeaturedProducts() {
  return (
    <Section id="products" className="bg-industrial-black">
      <SectionTitle
        eyebrow="Featured products"
        title="Compressor platforms for demanding industrial air supply"
        description="A first version product range for inquiry-oriented B2B presentation, built from mock data and ready for later CMS or database integration."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {products.map((product, index) => (
          <Reveal key={product.slug} delay={index * 0.08}>
            <Link
              href={`/products/${product.slug}`}
              className="group block overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]"
            >
              <div className="relative h-64 overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-industrial-black/85 to-transparent" />
                <span className="absolute left-4 top-4 rounded bg-industrial-yellow px-3 py-1 text-xs font-bold uppercase tracking-wide text-industrial-black">
                  {product.category}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-semibold text-white">{product.name}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {product.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {product.specs.map((spec) => (
                    <span
                      key={spec}
                      className="rounded border border-white/10 px-2.5 py-1 text-xs text-slate-300"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
