// What a concern can be about
export const concernTopics = ["Interview or hiring process", "Stipend, pay or offer", "Behaviour or harassment", "Unfair treatment", "Work conditions at a company", "Something else"];

// Answers on the Help and support page. Keep them in step with how the site works.
export const helpTopics: { title: string; items: { q: string; a: string; link?: { href: string; label: string } }[] }[] = [
  {
    title: "Resume",
    items: [
      { q: "How do I bring in my Newton resume?", a: "On the Newton portal, open your resume and press Copy link. Paste it under “Bring in your Newton portal resume” on the Resume page and we fill in the sections. Check every line before you use it.", link: { href: "/students/resume", label: "Open Resume" } },
      { q: "Which resume do companies see?", a: "Your default resume. The job board shows its name at the top. You can make several resumes for different roles and choose which one is the default.", link: { href: "/students/resume", label: "Open Resume" } },
      { q: "Why can’t I edit my resume?", a: "It is locked. Saving and locking keeps a version from changing by accident. Unlock it to edit again." },
      { q: "What does the ATS score mean?", a: "It is our own check of how complete and readable your resume is, and how well it covers a job’s skills. Companies use their own systems, so treat it as a guide and not a promise." },
    ],
  },
  {
    title: "Jobs and applications",
    items: [
      { q: "How is the resume match worked out?", a: "We look for the skills in the job description and count how many your default resume shows. Skills you have but never wrote down don’t count, so add them if they are true." , link: { href: "/students/jobs", label: "Open Job board" } },
      { q: "Can I withdraw an application?", a: "Yes, until the last date to apply. Open Your Applications on the job board, choose the job and press Withdraw." },
      { q: "Some jobs send me to the company’s site. What then?", a: "Apply there first, then come back and press “I’ve applied” so the job shows in Your Applications." },
    ],
  },
  {
    title: "Community and alumni",
    items: [
      { q: "Who can post in the community?", a: "Placed students and teachers can share interviews, assessments, reviews and advice. Every student can ask questions.", link: { href: "/students/community", label: "Open Community" } },
      { q: "Can I post without my name?", a: "Yes. Tick “Hide my name on this post” before you post it." },
      { q: "How do I contact an alum?", a: "Find them in the Alumni directory and use the Email or LinkedIn button on their card.", link: { href: "/students/alumni", label: "Open Alumni directory" } },
    ],
  },
  {
    title: "Your account",
    items: [
      { q: "Where is my work saved?", a: "In this browser, on this device. It won’t show on another phone or laptop, and clearing your browser data deletes it." },
      { q: "What happens when I log out?", a: "Everything saved in this browser is deleted, including resumes, applications and posts. Download any resume you need first." },
    ],
  },
];
