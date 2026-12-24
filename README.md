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
- E2E, accessibility (axe, WCAG 2.2 AA) and visual regression at 4 breakpoints: Playwright (`tests/e2e/`)
- CI runs the full suite on main branch pushes and pull requests (GitHub Actions)

## Writing a post

Add a Markdown file to `src/content/blog/` with `title`, `description`, `pubDate` and optional `tags` frontmatter, then push. The build validates frontmatter and generates the route.


## Keeping the portfolio current

- Edit `src/data/profile.ts` for employment, education and contact details. The first role supplies the home page and structured data.
- Add work to `src/data/projects.ts`. Keep existing slugs for links from the CV. Choose four entries for the home page with `featured: true`. Link only to public material.
- Export a public two-page CV to `public/cv/Piero-Flores-CV.pdf`. Check text and links, including the absence of personal phone numbers or references.
- After changes to the hero, run `npm run build`, `node scripts/generate-og.mjs` and build again to include the new social preview.
- Review all intentional layout changes at 320, 768, 1024 and 1440 px. Use the existing **Update visual baselines** GitHub workflow on the working branch for Linux snapshots. Run the full suite afterwards.
