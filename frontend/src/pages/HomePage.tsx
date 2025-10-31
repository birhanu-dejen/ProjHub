import Header from "../components/Header";
import Footer from "../components/Footer";
import Hero from "../components/landing/hero";
import Cta from "../components/landing/cta";
export default function HomePage() {
  return (
    <>
      <Header />
      <main className="pt-16">
        <Hero />
        <Cta
          heading="Stay on Top of Every Project"
          description="Organize tasks, track progress, and collaborate with your team — all in one unified dashboard designed for efficient project delivery."
        />
      </main>

      <Footer />
    </>
  );
}
