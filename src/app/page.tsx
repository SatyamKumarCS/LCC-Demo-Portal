import { PageMotion } from "@/components/motion/page-motion";
import { Achievements } from "@/components/site/achievements";
import { Campuses } from "@/components/site/campuses";
import { Collaborate } from "@/components/site/collaborate";
import { Enquiry } from "@/components/site/enquiry";
import { Feedback } from "@/components/site/feedback";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { HiringSteps } from "@/components/site/hiring-steps";
import { Introduction } from "@/components/site/introduction";
import { Numbers } from "@/components/site/numbers";
import { Results } from "@/components/site/results";
import { Roles } from "@/components/site/roles";
import { SummerOfCode } from "@/components/site/summer-of-code";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Introduction />
        <Results />
        <Numbers />
        <Roles />
        <Achievements />
        <SummerOfCode />
        <Feedback />
        <HiringSteps />
        <Enquiry />
        <Collaborate />
        <Campuses />
      </main>
      <Footer />
      <PageMotion />
    </>
  );
}
