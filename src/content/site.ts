// All page copy that changes from season to season lives here.
// Facts come from the public Newton School of Technology website (December 2026).

// Videos are hosted by the college. Swap in your own links if they move.
const upload = "https://d3dyfaf3iutrxo.cloudfront.net/general/upload";
const nst = "https://www.newtonschool.co/newton-school-of-technology-nst";

export const site = {
  name: "Learner Career Council",
  short: "LCC",
  college: "Newton School of Technology",
  collegeUrl: `${nst}/home`,
  reportsUrl: `${nst}/placement`,
  // Where "Student login" goes. The page is ready, but sign-in is not connected yet.
  studentLoginUrl: "/students",
  // Any email opens the student pages, with sample data: while developing, or on a site built with
  // STUDENT_DEMO=on. Turn the demo off before real students use the site.
  studentPreview: process.env.NODE_ENV === "development" || process.env.STUDENT_DEMO === "on",
  demoEmail: "asha.rao2024@rishihood.example.com",
  // WhatsApp, Discord or other student group link. Leave empty until there is one.
  communityUrl: "",
  learnerVideoUrl: `${upload}/b77bb990e0a4406a9e196f736217eaa8.mp4`,
};

// Links with a # are sections of the home page
export const nav = [
  { label: "Results", href: "/#results", inHeader: true },
  { label: "Roles", href: "/#roles", inHeader: false },
  { label: "Achievements", href: "/achievements", inHeader: true },
  { label: "Feedback", href: "/#feedback", inHeader: false },
  { label: "How it works", href: "/#hire", inHeader: true },
  { label: "Team", href: "/team", inHeader: true },
  { label: "Collaborate", href: "/#collaborate", inHeader: false },
  { label: "Campuses", href: "/#campuses", inHeader: false },
];

// Learners named on the college website, with where they interned.
export const interns: [name: string, company: string][] = [
  ["Vedansha Srivastava", "AssessHub"], ["Sayuri Janbandhu", "AssessHub"], ["Sahil Singh", "Bluecopa"],
  ["Swarnim Balpande", "Emergent"], ["Vinayak Mohakud", "Licious"], ["Sourya", "EKO"],
  ["Tanima Samanta", "Emergent"], ["Sumit Kumar Nayak", "Licious"], ["Ananya Pandey", "HappiMynd"],
  ["Pushkar Gupta", "Zeko AI"], ["Angelo Nelson", "Licious"], ["Manik Tyagi", "GOQII"],
  ["Pratik Kumar Pan", "SuperK"], ["Arun Kumar", "Accops"], ["Devendra Mishra", "Drona Aviation"],
  ["Nitin Sahu", "Firstcron"], ["Koyna Arya", "Zuvees"], ["Manthan Subhash Ziman", "The Hosteller"],
  ["Anishka Khurana", "NextYou"], ["Himanshu Mishra", "Genyx AI"], ["Parth Singh", "Sherlocks.AI"],
  ["Jatin Bisen", "Ridecell"], ["Birajit Saikia", "After Query"], ["Abhay Pratap Yadav", "CustomsVerse"],
  ["Adarsh Priydarshi", "NextYou"],
];

// Share in paid internships by their second year, and monthly stipends in rupees
export const batches = [
  { name: "Batch 2024-2028", campus: "ADYPU, Pune", rate: 98.3, highest: 190000, average: 23149, note: "30% in AI roles. Live tracking." },
  { name: "Batch 2023-2027", campus: "RU, Sonipat", rate: 93, highest: 125000, average: 23619, note: "" },
];

// `learner` is optional: someone who did this job, and what they made. Their photo comes from
// `portraits` in images.ts. These three are from the college website, which shows two different
// photos for Kartik Reddy, so no photo is used until the right one is confirmed.
export const roles: {
  name: string;
  short: string;
  skills: string[]; // also used to match students with openings
  more: string[]; // shown with the rest on the skills wall
  learner?: { name: string; role: string; built: string };
}[] = [
  {
    name: "Software development", short: "Software",
    skills: ["DSA", "Python", "Node.js", "React", "HTML", "CSS"], more: ["Java", "C++", "JavaScript", "Git", "GitHub", "Linux", "OOP", "DBMS", "Operating systems", "Computer networks", "Unit testing"],
    learner: { name: "Murali Madhav", role: "SDE intern, Zuvees", built: "Built a live analytics dashboard for the company’s operations team in Dubai." },
  },
  {
    name: "AI and machine learning", short: "AI and ML",
    skills: ["Python", "NLP", "GenAI", "AI integration", "AI modelling"], more: ["Machine learning", "Deep learning", "PyTorch", "TensorFlow", "Hugging Face", "LangChain", "RAG", "AI agents", "Prompt engineering", "Computer vision", "NumPy", "Pandas"],
    learner: { name: "Kartik Reddy", role: "AI developer intern, IIT Roorkee", built: "Built an AI system that recommends welfare schemes, designed for over 260 million users." },
  },
  { name: "Full-stack development", short: "Full-stack", skills: ["MERN stack", "React", "Node.js", "Prisma", "HTML", "CSS"], more: ["JavaScript", "TypeScript", "Next.js", "Express", "Tailwind CSS", "PostgreSQL", "REST APIs", "Docker", "GitHub"] },
  {
    name: "Frontend development", short: "Frontend",
    skills: ["React", "Design systems", "HTML", "CSS"], more: ["JavaScript", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "Figma", "Accessibility", "Web performance", "Responsive design"],
    learner: { name: "Rachit Kumar", role: "Frontend intern, Sarvam", built: "Built user interfaces from scratch for the company’s flagship product." },
  },
  { name: "Backend development", short: "Backend", skills: ["Python", "Node.js", "DSA", "MongoDB", "API integration"], more: ["Java", "SQL", "PostgreSQL", "Redis", "REST APIs", "GraphQL", "Microservices", "Docker", "Kubernetes", "AWS", "CI/CD"] },
  { name: "Product", short: "Product", skills: ["Data analytics", "Power BI", "Problem solving", "System design"], more: ["SQL", "Excel", "Figma", "User research", "Wireframing", "A/B testing", "Product strategy", "Roadmapping"] },
];

// Free places to practise each skill, shown on the student Preparation page
const mdn = "https://developer.mozilla.org/en-US/docs";
export const practice: Record<string, { name: string; url: string }> = {
  "DSA": { name: "NeetCode", url: "https://neetcode.io/roadmap" },
  "Python": { name: "Python tutorial", url: "https://docs.python.org/3/tutorial/" },
  "Node.js": { name: "Node.js guide", url: "https://nodejs.org/en/learn" },
  "React": { name: "React docs", url: "https://react.dev/learn" },
  "HTML": { name: "MDN", url: `${mdn}/Learn_web_development/Core/Structuring_content` },
  "CSS": { name: "MDN", url: `${mdn}/Learn_web_development/Core/Styling_basics` },
  "NLP": { name: "Hugging Face", url: "https://huggingface.co/learn/llm-course" },
  "GenAI": { name: "Prompting Guide", url: "https://www.promptingguide.ai/" },
  "AI integration": { name: "Hugging Face", url: "https://huggingface.co/learn/agents-course" },
  "AI modelling": { name: "Google", url: "https://developers.google.com/machine-learning/crash-course" },
  "MERN stack": { name: "Full Stack Open", url: "https://fullstackopen.com/en/" },
  "Prisma": { name: "Prisma docs", url: "https://www.prisma.io/docs" },
  "Design systems": { name: "Material Design", url: "https://m3.material.io/" },
  "MongoDB": { name: "MongoDB", url: "https://learn.mongodb.com/" },
  "API integration": { name: "MDN", url: `${mdn}/Web/API/Fetch_API/Using_Fetch` },
  "Data analytics": { name: "Kaggle Learn", url: "https://www.kaggle.com/learn" },
  "Power BI": { name: "Microsoft Learn", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi" },
  "Problem solving": { name: "LeetCode", url: "https://leetcode.com/problemset/" },
  "System design": { name: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
};

// Short summaries (not quotations) of recruiter feedback published by the college.
// A review appears once it names a learner. Add that name to `portraits` in images.ts to show a photo.
export const feedback: { company: string; learners: string[]; role: string; text: string }[] = [
  { company: "Sarvam", learners: ["Rachit Kumar"], role: "Frontend Supervisor", text: "Rachit delivered production-ready work alone, even when deadlines were two days or less." },
  { company: "Licious", learners: ["Angelo Nelson"], role: "Supply Chain Lead", text: "Angelo learned the operations quickly, then took ownership of vendor systems and dashboards with little follow-up." },
  { company: "Allen Digital", learners: ["Aryan"], role: "Backend Lead", text: "Aryan did well on automation and on-call failure analysis, and took a real interest in AI work." },
  { company: "Zoomcar", learners: [], role: "SDE", text: "NST interns have strengthened the team, with promising React and Node.js skills. Zoomcar hopes to keep them involved as projects grow." },
  { company: "Mugafi", learners: ["Tushar"], role: "Chief Product and Technology Officer", text: "Tushar settled in quickly during a reorganisation, worked on the core product, then built a full website and its features." },
  { company: "Drona Aviation", learners: ["Devendra Mishra"], role: "Head of Engineering", text: "Devendra is growing steadily in a real engineering environment. The company would consider hiring from NST again." },
  { company: "NextYou Innovations", learners: ["Anishka Khurana", "Adarsh Priydarshi"], role: "Founder", text: "Every NST intern they hired had already delivered a real project, and they now work on the main build." },
  { company: "Zeko AI", learners: ["Pushkar Gupta"], role: "Co-founder", text: "NST hires understand both the product and the business, which keeps the company coming back to hire more." },
  { company: "Athwart", learners: [], role: "Manager", text: "The intern’s greatest strength is going to the underlying data to find a cause, instead of patching the symptom." },
  { company: "Lear Labs", learners: ["Gourav"], role: "Manager", text: "Gourav now works at the level of a full engineer and is regularly trusted with high-stakes work." },
  { company: "Comminxy", learners: [], role: "Manager", text: "A good problem solver who considers design and user experience as well as code." },
  { company: "Go4Database", learners: [], role: "Manager", text: "Rates NST talent in AI and automation engineering as the best." },
];

export const gsocVideos = [
  { src: `${upload}/ffa8b34de17b49c8a95d3f44f4142944.mp4`, label: "Coding for Google in first year" },
  { src: `${upload}/351b0de2fc814297aecf37e8c10ad94e.mp4`, label: "A ₹1.25 lakh Summer of Code internship" },
  { src: `${upload}/829630be2c2c45e9abe1831d7362bbdc.mp4`, label: "My Summer of Code coding secret" },
  { src: `${upload}/97528639b55c403fad00df2472e5bed2.mp4`, label: "From medical aspirant to Summer of Code contributor" },
  { src: `${upload}/7de1abc7e31e410fa014c01a46223201.mp4`, label: "How five learners got into Summer of Code" },
];

export const formats = [
  { name: "Summer internship", detail: "Two months" },
  { name: "Final-year internship", detail: "6 to 12 months, with a path to a full-time offer" },
  { name: "Final-year placement", detail: "Full-time engineering roles" },
  { name: "Apprenticeship", detail: "Industry apprenticeships under NAPS" },
];

export const steps = [
  { title: "Register for free", text: "One short form with your work email." },
  { title: "Share your role requirements", text: "Skills, dates, location and stipend." },
  { title: "Get curated profiles", text: "Learners picked to match the role." },
  { title: "Interview and hire", text: "You run the interviews and make the call." },
  { title: "Onboard your new team members", text: "They take the open slot and start building." },
];

export const collaborate = [
  { title: "Masterclasses and lectures", text: "Teach learners what your engineers know." },
  { title: "Hackathons and workshops", text: "Set a real technical challenge and see how learners solve it." },
  { title: "Industry projects", text: "Give a learner team a real problem from your business." },
];

export const campuses = [
  ["Rishihood University", "Delhi NCR"],
  ["Ajeenkya DY Patil University", "Pune"],
  ["S-VYASA University", "Bengaluru"],
  ["St. Mary’s University", "Hyderabad"],
];

// The part of a university email that names the college. Check these against the addresses students really have.
export const collegeDomains: [label: string, college: string][] = [
  ["rishihood", "Rishihood University"],
  ["adypu", "Ajeenkya DY Patil University"],
  ["svyasa", "S-VYASA University"],
  ["stmarys", "St. Mary’s University"],
];

// Shown around the tiles in the hero.
export const facts = [
  { strong: "98.3%", rest: "of one batch in paid internships by their second year" },
  { strong: "150+ companies", rest: "hiring interns" },
  { strong: "India #4", rest: "WorldQuant IQC 2026" },
  { strong: "Four campuses", rest: "Delhi NCR, Pune, Bengaluru and Hyderabad" },
];
