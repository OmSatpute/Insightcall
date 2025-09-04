import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AboutUsPage } from "@/components/about/AboutUsPage";

export default function AboutUs() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <AboutUsPage />
      </main>
      <Footer />
    </div>
  );
}  