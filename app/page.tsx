import { CareLog } from "@/components/sections/CareLog";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { InquiryForm } from "@/components/sections/InquiryForm";
import { Partnership } from "@/components/sections/Partnership";
import { Programs } from "@/components/sections/Programs";

export default function Home() {
  return (
    <div id="top">
      <a
        href="#content"
        className="absolute top-3 left-3 z-[60] -translate-y-24 rounded-full bg-white px-4 py-2 font-bold text-forest focus:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        본문으로 이동
      </a>
      <Header />
      <main id="content">
        <Hero />
        <Partnership />
        <Programs />
        <CareLog />
        <InquiryForm />
      </main>
      <Footer />
    </div>
  );
}
