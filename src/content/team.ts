import type { Look } from "@/components/ui/person";

export const domains = ["Leadership", "Corporate relations", "Placements", "Training", "Technology", "Design and content"] as const;
export type Member = {
  name: string;
  role: string;
  domain: (typeof domains)[number];
  campus: string;
  line: string; // one sentence in their own words
  ask: string[]; // what to talk to them about
  look: Look; // the drawing, until there is a photo
};

// SAMPLE DATA. These people are made up, so the page can be designed before the real team is added.
// Replace the list, then set this to false: that removes the notice and lets search engines find the page.
export const sampleTeam = true;

export const team: Member[] = [
  { name: "Ira Menon", role: "Council lead", domain: "Leadership", campus: "Delhi NCR", line: "I count the open slots, then I go and close them.", ask: ["Council strategy", "New partnerships", "Placement policy"],
    look: { skin: 2, hair: "bob", hairColour: 0, top: "blazer", fill: "brick", colour: "sky", face: "smile", extras: ["earrings"], prop: "clipboard", tilt: -3 } },
  { name: "Kabir Sethi", role: "Deputy lead, operations", domain: "Leadership", campus: "Pune", line: "If it isn’t on the calendar, it isn’t happening.", ask: ["Drive schedules", "Campus coordination", "Escalations"],
    look: { skin: 1, hair: "quiff", hairColour: 0, top: "turtleneck", fill: "ink", colour: "amber", face: "grin", beard: "full", extras: ["round"], prop: "mug", tilt: 3 } },

  { name: "Zoya Rahman", role: "Head of corporate relations", domain: "Corporate relations", campus: "Bengaluru", line: "A good first call saves everybody ten emails.", ask: ["Hiring from NST", "Role briefs", "Company visits"],
    look: { skin: 1, hair: "hijab", hairColour: 4, top: "shirt", fill: "white", colour: "brick", face: "smile", prop: "phone", tilt: 2 } },
  { name: "Gurtej Bains", role: "Key accounts manager", domain: "Corporate relations", campus: "Delhi NCR", line: "I remember every recruiter’s coffee order.", ask: ["Repeat hiring", "Contracts", "Offer timelines"],
    look: { skin: 2, hair: "turban", hairColour: 5, top: "shirt", fill: "sky", colour: "amber", face: "smile", beard: "full", prop: "none", tilt: -2 } },
  { name: "Naina Kulkarni", role: "Startup partnerships", domain: "Corporate relations", campus: "Pune", line: "Small teams, big first jobs. That’s my whole pitch.", ask: ["Founding teams", "Internship formats", "Stipends"],
    look: { skin: 3, hair: "curly", hairColour: 1, top: "tee", fill: "amber", colour: "white", face: "grin", extras: ["earrings"], prop: "megaphone", tilt: 4 } },
  { name: "Joel Fernandes", role: "Outreach associate", domain: "Corporate relations", campus: "Hyderabad", line: "Every no is a not yet with bad timing.", ask: ["First contact", "Career fairs", "Referrals"],
    look: { skin: 4, hair: "buzz", hairColour: 0, top: "stripes", fill: "white", colour: "sky", face: "flat", beard: "goatee", extras: ["headset"], prop: "none", tilt: -4 } },

  { name: "Meher Contractor", role: "Head of placements", domain: "Placements", campus: "Delhi NCR", line: "The right match is obvious once you’ve read both sides.", ask: ["Final-year roles", "Offer questions", "Shortlists"],
    look: { skin: 0, hair: "bun", hairColour: 3, top: "blazer", fill: "brand", colour: "amber", face: "smile", extras: ["square"], prop: "none", tilt: 2 } },
  { name: "Aarav Bhonsle", role: "Internship coordinator", domain: "Placements", campus: "Pune", line: "Second-years surprise recruiters. I just open the door.", ask: ["Summer internships", "Applications", "Deadlines"],
    look: { skin: 3, hair: "curly", hairColour: 0, top: "hoodie", fill: "sky", colour: "brick", face: "grin", prop: "clipboard", tilt: -3 } },
  { name: "Tenzin Dolkar", role: "Student success partner", domain: "Placements", campus: "Bengaluru", line: "Bring me the rejection letter. We’ll read it together.", ask: ["One-to-one advice", "Resume reviews", "Confidence"],
    look: { skin: 1, hair: "long", hairColour: 0, top: "turtleneck", fill: "amber", colour: "brand", face: "smile", prop: "mug", tilt: -4 } },
  { name: "Vivaan Iyengar", role: "Placement data analyst", domain: "Placements", campus: "Hyderabad", line: "I put the numbers up only after I’ve checked them twice.", ask: ["Placement reports", "Stipend data", "Trends"],
    look: { skin: 2, hair: "short", hairColour: 0, top: "shirt", fill: "brick", colour: "white", face: "flat", extras: ["square"], prop: "laptop", tilt: 3 } },

  { name: "Lavanya Subramani", role: "Head of training", domain: "Training", campus: "Bengaluru", line: "Nobody is bad at interviews. They’re just out of practice.", ask: ["Mock interviews", "Preparation plans", "Workshops"],
    look: { skin: 4, hair: "braid", hairColour: 0, top: "kurta", fill: "brand", colour: "sky", face: "grin", extras: ["earrings"], prop: "book", tilt: -2 } },
  { name: "Reyansh Oberoi", role: "Technical interview coach", domain: "Training", campus: "Delhi NCR", line: "Say the slow solution out loud first.", ask: ["DSA", "System design", "Live coding"],
    look: { skin: 1, hair: "cap", hairColour: 6, top: "hoodie", fill: "ink", colour: "amber", face: "smile", beard: "stubble", prop: "laptop", tilt: 4 } },
  { name: "Pema Lhamo", role: "Communication coach", domain: "Training", campus: "Pune", line: "Tell me what you built as if I’m your neighbour.", ask: ["Speaking", "HR rounds", "Writing emails"],
    look: { skin: 0, hair: "pony", hairColour: 1, top: "stripes", fill: "brick", colour: "white", face: "smile", prop: "megaphone", tilt: 2 } },

  { name: "Farhan Qureshi", role: "Engineering lead", domain: "Technology", campus: "Bengaluru", line: "The best portal is the one you forget you’re using.", ask: ["The student portal", "Integrations", "Open source"],
    look: { skin: 2, hair: "quiff", hairColour: 1, top: "tee", fill: "brand", colour: "brick", face: "smile", beard: "full", extras: ["headset"], prop: "laptop", tilt: -3 } },
  { name: "Ananth Pillai", role: "Backend engineer", domain: "Technology", campus: "Hyderabad", line: "I delete more code than I write. It’s going well.", ask: ["APIs", "Data", "Job matching"],
    look: { skin: 5, hair: "afro", hairColour: 0, top: "hoodie", fill: "amber", colour: "sky", face: "grin", extras: ["round"], prop: "none", tilt: 3 } },
  { name: "Suhani Goswami", role: "Frontend engineer", domain: "Technology", campus: "Delhi NCR", line: "If a button moves, it should have a reason.", ask: ["Interfaces", "Accessibility", "Motion"],
    look: { skin: 3, hair: "beanie", hairColour: 4, top: "tee", fill: "white", colour: "brand", face: "smile", prop: "mug", tilt: -4 } },
  { name: "Dev Malhar", role: "AI and automation", domain: "Technology", campus: "Pune", line: "I automate the boring part so people can do the kind part.", ask: ["Resume scoring", "Automation", "Prototypes"],
    look: { skin: 4, hair: "short", hairColour: 0, top: "turtleneck", fill: "brick", colour: "amber", face: "flat", beard: "moustache", extras: ["round"], prop: "none", tilt: 2 } },

  { name: "Ishani Barua", role: "Design lead", domain: "Design and content", campus: "Bengaluru", line: "I’ll move it two pixels. You’ll feel it.", ask: ["Brand", "Decks", "Posters"],
    look: { skin: 1, hair: "bob", hairColour: 6, top: "tee", fill: "ink", colour: "sky", face: "flat", extras: ["earrings"], prop: "pencil", tilt: 3 } },
  { name: "Nikhil Tamang", role: "Photo and film", domain: "Design and content", campus: "Delhi NCR", line: "Stand near the window and forget I’m here.", ask: ["Learner stories", "Event coverage", "Video"],
    look: { skin: 2, hair: "beanie", hairColour: 5, top: "stripes", fill: "sky", colour: "white", face: "smile", beard: "goatee", prop: "camera", tilt: -3 } },
  { name: "Rhea Thakkar", role: "Content and social", domain: "Design and content", campus: "Pune", line: "One true sentence beats five hashtags.", ask: ["Announcements", "Learner interviews", "Newsletter"],
    look: { skin: 3, hair: "long", hairColour: 2, top: "shirt", fill: "amber", colour: "brick", face: "grin", extras: ["round"], prop: "phone", tilt: 4 } },
];

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");
