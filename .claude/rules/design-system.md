---
paths:
  - "src/components/**"
  - "src/app/(frontend)/**"
  - "src/lib/defaults.ts"
---

# Design system

Tokens are defined in `@theme` in `src/app/(frontend)/globals.css`. Colours are the T-Sign brand palette (navy `#0B2D5B`, blue `#2D8CFF`, sky `#6ED1FF`, light blue `#E8F3FF`, lavender `#DCC9FF`, blush `#FFD6E7`); layout comes from the tesseractapps.com.au visual language, and the content structure follows docusign.com.
- **Blue on text.** Buttons and links use `primary` (`#1B6FE0`, the brand blue darkened to pass 4.5:1 with white). The brand blue itself (`brand`) is for icons, glows and gradients only. Lavender and blush are backgrounds and small badges, never text.
- **Surfaces.** Light sections use `.bg-airy` (sky into lavender) or `bg-surface`. The home hero uses `.bg-sky`, which runs under the transparent header (`data-hero-under-header`) and fades to white below the video; the section after it adds `.fade-in-top` to blend in. Use fades only where a hard edge shows, not on every section. Don't put two `.bg-airy` sections next to each other. Feature, bento and testimonial cards on these use `.card-glass` (frosted); forms, pricing and dense content keep the crisp `.card`.
- **Headings** are `font-semibold`, not bold.
- **Mascots** (white buddy with a tie, lavender buddy) go through `components/ui/Mascot.tsx`, and only where they carry meaning: the 404 page, checkout success and cancel, the home Journey, the FAQ's "Can't find your answer?" line, the contact form's sent state, the pricing cards (one buddy on a personal plan, the pair on a team plan), the Workflow block (you beside the document, the lavender buddy on the first signer or cheering at "Sent to every signer"), the Documents chip cloud (the pair reading a document), the CTA's "Show the mascots" switch (both variants; on for every industry page), and blog cover images (the content team's artwork, shown uncropped). Roles: the white buddy (with the tie) is you, the sender; the lavender buddy is the people you send to. In the Journey, a step's note is said in a speech bubble by the white buddy (`speaker` in `Journey.tsx`), and the signing-order and status previews carry their own mascots via `<Preview mascots>` (Journey only). Keep them off pricing, legal pages, regulated industries and forms. The cutouts are small: stay within the sizes noted in `Mascot.tsx`.
- **Intro film.** `components/BrandVideo.tsx` (the Showcase hero) plays muted on a loop with pause and sound buttons, and waits on its poster under reduced motion. Re-encode replacements to about 720p H.264 and 2 MB.
- Use the accent red sparingly.
- Use these tokens and components rather than ad-hoc colors.
- `Reveal` gives a fade-up on scroll. Its shown state lives in React (never write `data-reveal` from outside), it only hides content under `@media (scripting: enabled)`, and it respects reduced motion.
- **Pass ButtonLink an `arrow` prop** to get the trailing arrow in its own circle.
- Every enabled button gets `cursor: pointer` from the base styles in `globals.css`.
- **Design skills.** `.claude/skills/design-taste-frontend`, `redesign-existing-projects` and `web-design-guidelines` apply. The Tesseract reference overrides them where they conflict (Inter, sticky header, pill buttons, navy CTA band, numbered steps). Rules we follow:
  - At most one eyebrow label every three sections.
  - No grids of three identical cards, and no empty cells in a grid. Neighbouring sections use different layout families; use block variants to vary pages built from the same blocks.
  - No em-dashes in copy.
  - Hero subtext stays at 20 words or fewer.
  - No fake div-only screenshots. Product visuals are the intro film (home hero) and the small UI previews in `components/previews` (shared `Frame`, sample data with realistic, varied names). Add a new preview there rather than drawing one inline.
  - Use `tabular-nums` on prices.
  - Use `…` in loading text and placeholders.
- The site is light theme only (`color-scheme: light`). Its deliberate dark elements are the navy CTA and statement bands, the navy hero variant, the footer, and the inner-page hero.
- **Code-built inner pages** (pricing, contact, legal) open with `components/ui/PageHero.tsx`: the navy gradient hero (`.bg-navy-hero`) from the tesseractapps.com.au platform and capability pages, with a boxed `.tag tag-light` label and optional badges and a stats strip. Block-built pages (home, product, industry, industries hub, start free trial) use the Hero block and its variants instead. `.tag` is the boxed label; on dark surfaces, accents use `sky` (`#5bb8f5`).
- **Plan visuals.** Plans show `PlanIcon` (person for Individual, building for per-user plans) wherever a plan is named: pricing cards, the checkout form header, the comparison table and the home pricing preview.
