import type { Metadata } from "next";
import { AlumniList } from "@/components/portal/alumni-list";
import { PageBar } from "@/components/portal/portal-frame";
import { alumni, sampleAlumni } from "@/content/alumni";
import { site } from "@/content/site";

export const metadata: Metadata = { title: `Alumni directory | ${site.name}` };

export default function AlumniPage() {
  const people = alumni.length ? alumni : sampleAlumni;
  return (
    <>
      <PageBar title="Alumni directory" />
      <div className="px-3 pb-6 sm:px-5">
        {people === sampleAlumni && people.length > 0 && <p className="mb-3 w-fit rounded-2xl bg-warn-soft px-4 py-1.5 text-sm text-warn">People named “Sample Alum” are made up, so you can try the page. Their email and LinkedIn buttons don’t reach anyone.</p>}
        <AlumniList people={people} />
      </div>
    </>
  );
}
