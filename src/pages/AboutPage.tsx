import React from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutMissionSection } from "@/components/about/AboutMissionSection";
import { AboutHowItWorksSection } from "@/components/about/AboutHowItWorksSection";
import { AboutPackagesSection } from "@/components/about/AboutPackagesSection";
import { AboutCTA } from "@/components/about/AboutCTA";

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-ink">
      <PublicNavbar activeHref="/about" />
      <main className="flex-1">
        <AboutHero />
        <AboutMissionSection />
        <AboutHowItWorksSection />
        <AboutPackagesSection />
        <AboutCTA />
      </main>
      <PublicFooter />
    </div>
  );
}
