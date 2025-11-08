import Hero from "../components/landing/hero";

import RootLayout from "@/layouts/RootLayout";

export default function HomePage() {
  return (
    <RootLayout>
      <main className="pt-16">
        <Hero />
      </main>
    </RootLayout>
  );
}
