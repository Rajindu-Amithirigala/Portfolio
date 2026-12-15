import InkNav from "@/components/ink/InkNav";
import InkHero from "@/components/ink/InkHero";
import HeroStage from "@/components/ink/HeroStage";
import About from "@/components/ink/About";
import Education from "@/components/ink/Education";
import Skills from "@/components/ink/Skills";
import Projects from "@/components/ink/Projects";
import Leadership from "@/components/ink/Leadership";
import Contact from "@/components/ink/Contact";
import OtherProjects from "@/components/ink/OtherProjects";
import Footer from "@/components/ink/Footer";
import SmoothScroll from "@/components/ink/SmoothScroll";
import PageVeil from "@/components/ink/PageVeil";
import Soundscape from "@/components/ink/Soundscape";
import Preloader from "@/components/ink/Preloader";
import { SITE_URL } from "@/lib/site";

/** structured data so search engines know whose site this is */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rajindu Amithirigala",
  url: SITE_URL,
  jobTitle: "Software Engineering Student",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Informatics Institute of Technology (IIT), affiliated with the University of Westminster",
  },
  address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
  sameAs: ["https://github.com/Rajindu-Amithirigala", "https://www.linkedin.com/in/rajindu-amithirigala"],
};
// "<" escaped so the JSON can never close the script tag early
const PERSON_JSON = JSON.stringify(PERSON).replace(/</g, "\\u003c");

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PERSON_JSON }} />
      <Preloader />
      <SmoothScroll />
      <PageVeil />
      <InkNav />
      <Soundscape />
      <main>
        <HeroStage>
          <InkHero />
        </HeroStage>
        <About />
        <Education />
        <Skills />
        <Projects>
          <OtherProjects />
        </Projects>
        <Leadership />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
