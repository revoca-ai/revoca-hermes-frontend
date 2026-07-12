import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import OrgTheater from "@/components/OrgTheater";
import PersonalBrainDemo from "@/components/PersonalBrainDemo";
import TwoBrains from "@/components/TwoBrains";
import Capabilities from "@/components/Capabilities";
import Trust from "@/components/Trust";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <OrgTheater />
        <PersonalBrainDemo />
        <TwoBrains />
        <Capabilities />
        <Trust />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
