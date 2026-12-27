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
      <div className="p-5">
        {people === sampleAlumni && people.length > 0 && <p className="mb-5 rounded-lg bg-warn-soft px-4 py-2 text-warn">People named “Sample Alum” are made up, so you can try the page. Their email and LinkedIn buttons don’t reach anyone.</p>}
        <AlumniList people={people} />
      </div>
    </>
  );
}
