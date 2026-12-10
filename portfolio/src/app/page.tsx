import InkNav from "@/components/ink/InkNav";
import InkHero from "@/components/ink/InkHero";
import HeroStage from "@/components/ink/HeroStage";
import About from "@/components/ink/About";
import Education from "@/components/ink/Education";
import Skills from "@/components/ink/Skills";
import Projects from "@/components/ink/Projects";
import Leadership from "@/components/ink/Leadership";
import Footer from "@/components/ink/Footer";
import SmoothScroll from "@/components/ink/SmoothScroll";
import Soundscape from "@/components/ink/Soundscape";
import Preloader from "@/components/ink/Preloader";

export default function Home() {
  return (
    <>
      <Preloader />
      <SmoothScroll />
      <InkNav />
      <Soundscape />
      <main>
        <HeroStage>
          <InkHero />
        </HeroStage>
        <About />
        <Education />
        <Skills />
        <Projects />
        <Leadership />
      </main>
      <Footer />
    </>
  );
}
