# Learner Career Council website

Public site and student portal for the Newton School of Technology placement cell. Next.js, TypeScript and Tailwind CSS.

- `npm run dev` starts it at http://localhost:3000
- Recruiter enquiries: copy `.env.example` to `.env.local` and fill in the values
- [docs/redesign.md](docs/redesign.md) explains the design direction and the reasons behind it

## Content

- `src/content/site.ts` holds the stats, companies, learners and hiring steps
- `src/content/achievements.ts` holds the achievements, for the home page and `/achievements`
- `src/content/team.ts` holds the team. **These twenty people are sample data**: replace them, then set `sampleTeam` to `false`
- `src/content/jobs.ts` holds the openings on the student job board
- `src/content/alumni.ts` holds the alumni directory
- `src/content/portal.ts` holds **sample** milestones, contests and events, and `src/content/year-guide.ts` the advice for each academic year
- `src/content/support.ts` holds the help answers and concern topics

## Code

- `src/app/globals.css` holds the colours, type and shared styles
- `src/components/site/` holds the public pages, one file for each section
- `src/components/portal/` holds the student portal. Students land on `/students/overview` after they log in
- `src/components/charts/` holds the dashboard charts. They take plain data and know nothing about students
- `src/components/motion/` holds the GSAP setup and scroll scenes. The markup is always the finished state, so the page works without motion
- `src/components/webgl/` holds the shaders
- `src/components/ui/` holds the pieces both sides share
- `src/lib/` holds saved student data, resume scoring and job matching. `src/lib/portal-backend.ts` is the one place that reads milestones and saves registrations. **Connect the Newton portal there**; it uses sample data and cookies until then. `src/lib/university-email.ts` reads batch and college from the login email; the college names it knows are `collegeDomains` in `src/content/site.ts`
