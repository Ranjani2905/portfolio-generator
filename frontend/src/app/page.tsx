import React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AiFeaturesSection,
  ExampleAndFaqSection,
  FinalCtaSection,
  HeroSection,
  HowItWorksSection,
  TemplatesShowcaseSection,
} from "@/components/landing/LandingSections";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <TemplatesShowcaseSection />
        <AiFeaturesSection />
        <ExampleAndFaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
