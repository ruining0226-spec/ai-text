import { Applications } from "@/components/home/Applications";
import { FactoryStrength } from "@/components/home/FactoryStrength";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { LatestArticles } from "@/components/home/LatestArticles";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function Home() {
  return (
    <div className="min-h-screen bg-industrial-black">
      <Header />
      <main>
        <Hero />
        <FeaturedProducts />
        <Applications />
        <WhyChooseUs />
        <FactoryStrength />
        <LatestArticles />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
