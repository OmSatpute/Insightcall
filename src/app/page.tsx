import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Demo } from "@/components/landing/Demo";
import { WhyChooseUs } from "@/components/landing/WhyChooseUs";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Demo />
        <WhyChooseUs />
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
