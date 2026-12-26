// Mirrors the Google Summer of Code section on the college home page, using that page's exact values.
import Image from "next/image";
import googleWord from "@/assets/gsoc/google-word.avif";
import logo from "@/assets/gsoc/gsoc-logo.avif";
import play from "@/assets/gsoc/play.svg";
import { Carousel } from "@/components/carousel";
import { VideoButton } from "@/components/video-button";
import { gsocLearners, gsocPosters } from "@/content/images";
import { gsocVideos } from "@/content/site";

export function SummerOfCode() {
  return (
    <section id="gsoc" className="bg-[#fff3d6] text-[#16191d]">
      <div className="mx-auto flex max-w-[1232px] flex-col gap-[23px] py-[30px] sm:gap-8 sm:px-8 sm:py-[60px] min-[1300px]:px-4">
        <div className="flex max-w-[1110px] flex-col gap-3 px-4 sm:px-0">
          <Image src={logo} alt="Google Summer of Code" className="h-[30px] w-auto self-start sm:h-8" />
          <h2 className="text-[19.1px] leading-[23.6px] font-semibold tracking-normal text-wrap sm:text-[25.44px] sm:leading-[38.7px]">
            12 learners secured internships through{" "}
            <span className="bg-contain bg-bottom bg-no-repeat text-transparent" style={{ backgroundImage: `url(${googleWord.src})` }}>Google</span>{" "}
            Summer of Code, each earning a stipend of up to{" "}
            <span className="text-[26.7px] font-bold whitespace-nowrap text-[#d17300] italic sm:text-[28px]">₹2.5 lakh</span>
          </h2>
        </div>
        <Carousel label="Summer of Code learners" className="auto-cols-[139px] gap-[10px] sm:auto-cols-[220px]">
          {gsocLearners.map((l) => (
            <li key={l.name} className="overflow-hidden rounded-[4px] bg-white">
              <Image src={l.photo} alt="" loading="eager" className="h-auto w-full rounded-[4px] object-cover" />
              <p className="p-[11px] text-base leading-[24.4px] font-semibold sm:p-3 sm:text-lg sm:leading-[28.8px]">{l.name}</p>
            </li>
          ))}
        </Carousel>
        <Carousel label="Summer of Code stories" className="auto-cols-[263px] gap-[24px] sm:auto-cols-[320px] sm:gap-[22px]">
          {gsocVideos.map((v, i) => (
            <li key={v.src}>
              <VideoButton src={v.src} label={v.label} className="relative block w-full overflow-hidden rounded-lg">
                <Image src={gsocPosters[i]} alt="" loading="eager" className="aspect-[512/288] w-full object-cover" />
                <Image src={play} alt="" className="absolute inset-0 m-auto size-[40px] lg:size-[52px]" />
              </VideoButton>
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
