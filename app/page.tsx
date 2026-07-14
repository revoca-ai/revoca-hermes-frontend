import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import OrgTheater from "@/components/OrgTheater";
import TwoBrains from "@/components/TwoBrains";
import Vision from "@/components/Vision";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <OrgTheater />
        <TwoBrains />
        <Vision />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
