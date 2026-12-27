import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import play from "@/assets/gsoc/play.svg";
import { Community } from "@/components/portal/community";
import { PageBar } from "@/components/portal/portal-frame";
import { VideoButton } from "@/components/ui/video-button";
import { gsocPosters } from "@/content/images";
import { gsocVideos, site } from "@/content/site";
import Loading from "../loading";

export const metadata: Metadata = { title: `Community | ${site.name}` };

export default function CommunityPage() {
  return (
    <>
      <PageBar title="Community">
        {site.communityUrl && <a href={site.communityUrl} className="p-btn ml-auto">Join the group</a>}
      </PageBar>
      <Suspense fallback={<Loading />}>
        <Community>
          <section aria-labelledby="stories" className="min-w-0 rounded-2xl bg-white p-5">
            <h2 id="stories" className="text-base leading-6 font-[650]">Watch learner stories</h2>
            <ul className="mt-3 flex gap-4 overflow-x-auto xl:grid xl:gap-3">
              {gsocVideos.map((v, i) => (
                <li key={v.src} className="w-[200px] shrink-0 xl:flex xl:w-auto xl:items-center xl:gap-3">
                  <VideoButton src={v.src} label={v.label} className="relative block w-full shrink-0 overflow-hidden rounded-xl xl:w-[112px]">
                    <Image src={gsocPosters[i]} alt="" className="aspect-[512/288] w-full object-cover" />
                    <Image src={play} alt="" className="absolute inset-0 m-auto size-9 xl:size-7" />
                  </VideoButton>
                  <p className="text-[13px] leading-[18px] font-[550] max-xl:mt-1.5">{v.label}</p>
                </li>
              ))}
            </ul>
          </section>
        </Community>
      </Suspense>
    </>
  );
}
