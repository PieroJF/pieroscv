# pieroscv.com

Personal CV/portfolio and technical blog of **Piero Jesus Flores Lopez** — Head of AI & Automation at Elevate AI and mechatronics engineer with an MSc in Robotics.

Live at [pieroscv.com](https://pieroscv.com).

## Stack

- [Astro](https://astro.build) — static pages with client-side project filters and an interactive 3D viewer for Atelier
- [Tailwind CSS v4](https://tailwindcss.com) with shared design tokens and locally hosted variable fonts
- Blog as a Markdown and MDX content collection (`src/content/blog/`)
- Hosted on Cloudflare Workers (static assets), deployed via git-connected Workers Builds

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # static build to dist/
npm run test      # unit (Vitest) + E2E/a11y/visual (Playwright)
```

## Testing

- Unit tests: Vitest (`tests/unit/`)
- Playwright covers end-to-end flows, accessibility (axe, WCAG 2.2 AA) and visual regression at five widths in `tests/e2e/`.
- CI runs the full suite on main branch pushes and pull requests (GitHub Actions)

## Writing a post

Add a Markdown file to `src/content/blog/` with `title`, `description`, `pubDate` and optional `tags` frontmatter, then push. The build validates frontmatter and generates the route.


## Keeping the portfolio current

- Edit `src/data/profile.ts` for employment, education and contact details. The first role supplies the home page and structured data.
- Preserve the 19 legacy anchor IDs and seven home page projects (Atelier in the spotlight and six featured cards). Edit facts in `src/data/projects.ts` and comparisons in `src/data/stories.ts`. Link related cases by project ID.
- Resolve links through `src/lib/project-routes.ts`. Keep `/projects/clearpath-moose/` and `/projects/atelier-metrology/` separate from the 17 pages built by the shared route.
- Store approved public media in `src/assets/projects/`. Use fictional examples for business workflows. Keep client data and internal documents out of the public build.
- Export a public two-page CV to `public/cv/Piero-Flores-CV.pdf`. Check text and links, including the absence of personal phone numbers or references.
- After changing a project title or route, run `npm run build`, `node scripts/project-previews.mjs` and `npm run build` again. Review the 17 generated cards in `public/og/projects/`. Atelier and Moose use their own images.
- After changes to the hero, run `npm run build`, `node scripts/generate-og.mjs` and build again to include the new social preview.
- Run `npm run astro -- check`, build the site and run `npm test`. Review layouts at 320, 390, 768, 1024 and 1440 px. Compare visual baselines on Linux and Windows separately. Update only reviewed screenshots on the platform that produced them.
