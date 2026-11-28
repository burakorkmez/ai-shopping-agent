import { Demo } from "@/components/landing/demo";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PageShell } from "@/components/landing/page-shell";
import { Pricing } from "@/components/landing/pricing";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Demo />
      <HowItWorks />
      <Features />
      <Pricing />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
