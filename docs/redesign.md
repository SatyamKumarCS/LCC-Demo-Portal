# LCC redesign: direction and plan

## 1. What LCC is

The Learner Career Council is the placement cell of Newton School of Technology.

| Audience | Comes to | Must be able to |
|---|---|---|
| Companies | judge the learners, then hire | see certified results, see roles and skills, read manager feedback, send an enquiry |
| NST students | get their first role | build a resume, check it, find and track jobs, prepare, ask for help |

There is no database. The public page is static content plus one enquiry form. The student side keeps
its data in the browser, with server actions for email, resume import and AI suggestions.

**Nothing below may be lost:** certified report links and auditors, the summary-not-quotation note on
feedback, the UGC disclaimer, the sample-data notices, the preview gate on student pages, the
one-page A4 resume and its PDF export, and every form's validation, honeypot and error text.

## 2. What the reference does

- **Structure.** Hairline guides with small square nodes where they cross. Content sits in the cells.
- **Shape language.** One kit of flat tiles (square, circle, triangle, quarter, leaf, arch) that slide
  into each other's gaps like a sliding puzzle. One circle leaves the hero and travels down the page.
- **Type.** One tight sans at two or three sizes, with a handwritten label as the only second voice.
- **Colour.** Grey ground, black, flat muted fills. No gradients, almost no shadows.
- **Controls.** A black pill with a detached ellipse holding an arrow; the two fuse on hover.
- **Scroll.** Pinned scenes that each make one point: a panel that grows to full bleed, stacked cards,
  an arc wheel, a mosaic dissolve, a dithered shader footer.
- **Motion values.** `power2–4`, `expo.out`, `back.out(1.4–2.5)`; .3–1.2s; stagger .02–.08; scrubbed
  scenes run linear.

## 3. Our idea: everything finds its place

A placement cell places people. The sliding-tile puzzle already says that, so we make it literal:

- Tiles hold **real learners and real company marks**, not only abstract shapes.
- The band always has **open slots**. Tiles slide in to fill them.
- One tile, the LCC mark, leaves the hero, lands in the introduction, and companies gather round it.
- The same solids return in 3D in the footer and on the student login page.
- In the student dashboard, the open slots are the student's own next steps.

### How it differs from the reference

| | Loopsii | LCC |
|---|---|---|
| Ground | neutral grey | cool paper `#eef1f5` |
| Lead colour | lime | NST blue `#0673f9` |
| Fills | lime, coral, apricot, sage | blue, sky, marigold, brick (from the campus buildings), ink navy |
| Type | Saans | Mona Sans, using its width axis for display |
| Second voice | Caveat | Kalam, a hand drawn by Indian Type Foundry |
| Tiles | abstract | faces, company marks and open slots |
| Corner labels | feature names | four checked facts |
| Loader | lime screen, 3–5s, every visit | the role loader (section 5), 2.3s when the site is opened, skipped by a click or key |

### Colour

| Token | Hex | Use |
|---|---|---|
| paper | `#eef1f5` | page ground |
| ink | `#0b1626` | text, main button, dark scenes |
| brand / deep | `#0673f9` / `#005ed1` | lead fill / links and text on light |
| sky | `#a9d0ff` | fill |
| marigold | `#ffb224` | fill, focus |
| brick | `#f07a57` | fill |
| line | `#c3ccd8` | guides |
| slate | `#525c6b` | secondary text |

Text on blue is white at 18px and up, or uses deep. Text on sky, marigold and brick is ink.

### Type

Mona Sans variable. Display 600 at 112% width, −0.035em, line height 1. Body 450. Kalam only for short labels,
never for information that appears nowhere else.

## 4. Public page

| # | Section | Reference scene | LCC content | Motion |
|---|---|---|---|---|
| 1 | Nav | shrinking pill | links, student login, hire | full width → compact; inverts over dark scenes |
| 2 | Hero | tile band | headline with a changing last word, both audience entries, four facts | tiles slide in, keep trading places, answer the pointer |
| 3 | Introduction | circle and orbit | who we are, 17 hiring companies | LCC tile lands, logos orbit |
| 4 | Results `#results` | panel to full bleed | 98.3%, 25 named interns | panel grows, figure opens, name pills appear |
| 5 | Numbers | guided grid | two batches, stipends, two certified reports, learner video | lines draw, figures count |
| 6 | Roles `#roles` | glyph cards and physics | six roles, 20 skills, learner spotlights | glyphs loop; skill blocks fall and sort themselves |
| 7 | Achievements `#achievements` | five panels, one open | Google, Emergent, ICPC, WorldQuant, NASA | a panel opens on hover, press or tap; nothing depends on the scroll |
| 8 | Summer of Code `#gsoc` | folders | 12 learners, 5 video stories | folder tabs lift |
| 9 | Feedback `#feedback` | testimonial slider | reviews that name a learner | card slides, counter |
| 10 | How it works `#hire` | a flight of stairs | five hiring steps | the LCC tile hops up a step at a time and lands in the open slot |
| 11 | Enquiry `#enquiry` | pricing | four formats, the form | choosing a format fills in the form |
| 12 | Collaborate `#collaborate` | accordion | three ways to meet learners | row opens to a photo |
| 13 | Campuses `#campuses` | guided grid | four campuses, aerial photo | photos in tile shapes |
| 14 | Footer | dithered shader | disclaimer, links | 3D solids turn with the pointer |

"Hire from us" goes straight to the form, so nobody has to scroll through a pinned scene to enquire.

## 5. Student portal

New **Overview** at `/students/overview`, the first page after login. Everything on it comes from data the
portal already has. Milestones and events are samples until the Newton portal is connected in
`lib/portal-backend.ts`. The job and progress blocks share one place, one shown at a time, to keep the page short.

| Block | Question it answers | Form | Source |
|---|---|---|---|
| Profile and milestones | Who am I here, and where am I in each domain? | profile card, five 3D milestone towers (CSS only) | `usePortal` |
| Contests and events | What can I join? | cards with a register button | `usePortal`, `register` |
| Calendar and activity | What is coming up? | month grid and a short list | `usePortal`, `jobs` |
| Year guide | What matters this year? | tips and people for the academic year | `year-guide.ts` |
| Applications | Where do I stand? | stage pipeline | `useApplications` |
| Match by job | Where do I fit best? | sorted bars, one hue | `matchJob` |
| Closing soon | What am I about to miss? | dated timeline | `jobs` |
| Role readiness | Which role am I closest to? | bars per role | `usePrep`, `roles` |
| Community | What is new? | short list | `useCommunity` |

Every chart has text values, a keyboard-reachable tooltip and a table view. Empty states say what to do.
The other pages keep their behaviour and take the new controls, cards, frame and type.

**Role loader** (`ui/role-loader.tsx`): six role tiles drop into open slots while the role names roll past. It plays when the public site is opened (`site/page-loader.tsx`), not when moving between its pages, and the page's own opening starts as it leaves (`motion/on-open.ts`). It also plays once after login (`WELCOME` in `student-login.tsx`; skipped when motion is reduced). Elsewhere it only shows during a real wait: a page or list still loading, a resume import, AI suggestions.

## 6. Engineering

```
src/components/
  ui/       arrow button, guides, tiles, labels: no page knowledge
  motion/   GSAP setup and shared scroll behaviours
  webgl/    one canvas host, one file per shader
  site/     public page sections, one file each
  portal/   student pages
  charts/   dashboard charts
```

- Sections are server components. Only the moving part of a section is a client component.
- **No new dependencies.** GSAP already ships the plugins needed. The 3D scene is one fragment shader,
  drawn at about a quarter of the resolution because the pixels are the look. That avoids three.js.
- **No scroll hijacking.** The reference uses Lenis; we keep native scroll and smooth the scrubs instead.
- Shaders load on approach, stop off screen and when the tab is hidden, and fall back to a flat fill.
- Reduced motion: every scene has a finished, static, unpinned layout.
- Without JavaScript the whole public page is readable.
- Phones: no pinned stairs, no orbit drag, no hover-only information.

## 7. Order of work

1. Tokens, type, UI kit, motion helpers, shaders
2. Public page, top to bottom
3. Portal frame, login, Overview, then the reskin of the other pages
4. Check: types, lint, production build, keyboard, contrast, reduced motion, 375 / 768 / 1440, performance

## 8. Build log

What changed from the plan while building:

- **Hiring formats** are the radio cards inside the enquiry form, not a separate list above it.
- **The hiring stairs** replaced an arc wheel. The camera climbs at one steady speed, without stopping on each step.
- **Facts in the hero** became corner labels on the tile band.
- **The Overview** uses five step slots, match bars, a closing-date strip and clickable skill squares. Every chart has a table view, except Applications, which is already text.
- **Finished-step shapes** avoid the cut and triangle tiles, which hid the tick.
- **Tabular digits** are off. In Mona Sans they look like a different, monospaced font.

Two motion rules that came out of bugs:

- Code that runs forever (the tile swaps) goes through `context.ignore()`. Otherwise GSAP records every tween, and calling an outer context from an inner callback makes the two contain each other. Crossing 1024px then crashes with a stack overflow.
- Animations that play once and reveal something must be switched off when motion is paused, not frozen at their first frame.

Measured on the production build at 1440 × 900 on the development Mac: about 120 frames per second through a full scroll, no long tasks, layout shift 0.026, 249 KB of JavaScript.

The hero sizes itself from the window's width and height: the tile band shrinks to fit the space under the headline, and the facts sit beside it instead of above. Tablets (768px and up) get the wide band; phones get the 5 × 4 one.

## 9. Achievements and Team pages

Both take their pace from https://rngs.co: capitals set very tight, black and white scenes that alternate, saturated cards, bracketed labels, figures in ruled rows and a large team grid. What stays ours: Mona Sans, the tile shapes, the site's colours and the drawings.

- **`/achievements`**: the letter O in the headline is a photo of a learner. Below it, a wall of six covers, then every team in the ICPC prelims drawn as one square.
- **`/team`**: a drawn group photo, council figures counted from the data, a statement read along with the scroll, then the team wall. It filters by domain and opens details for each person.
- **Type**: `shout` is the poster style. Use it for a few words at a time.
- **Portraits**: `ui/person.tsx` draws each person from a short description (skin, hair, clothes, prop). They stand in until there are photos.
- **Sample data**: the twenty people in `content/team.ts` are made up. While `sampleTeam` is true, the page says so and search engines are told not to list it.
- **Smooth scrolling** (`motion/smooth-scroll.ts`) turns mouse wheel steps into one glide. Touch, keys, the scrollbar and links scroll natively. It is off when motion is reduced or paused.
- **Skills wall**: a role's `skills` are also used to match students with openings. Its `more` list only appears on the wall. The `more` skills are typical for each role and do not come from the college website, so check them against the curriculum.
