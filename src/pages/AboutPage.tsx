import React from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutStorySection } from "@/components/about/AboutStorySection";
import { AboutHowItWorksSection } from "@/components/about/AboutHowItWorksSection";
import { AboutCTA } from "@/components/about/AboutCTA";
import { useJsonLd } from "@/lib/seo";
import { ABOUT_AEO_SCHEMA } from "@/lib/aeo-schemas";

export function AboutPage() {
  useJsonLd("about-aeo", ABOUT_AEO_SCHEMA);
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-ink">
      <PublicNavbar activeHref="/about" />
      <main className="flex-1">
        <AboutHero />
        <AboutStorySection />
        <AboutHowItWorksSection />
        <AboutCTA />
      </main>
      <PublicFooter />
    </div>
  );
}
