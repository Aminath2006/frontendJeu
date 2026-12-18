import Hero from "../../components/site/Hero";
import About from "../../components/site/About";
import Services from "../../components/site/Services";
import Testimonials from "../../components/site/Testimonials";
import Team from "../../components/site/Team";

export default function SiteHome() {
  return (
    <>
      <Hero />
      <About />
      <Services />
      <Testimonials />
      <Team />
    </>
  );
}