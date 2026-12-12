# Gammacoders website implementation plan

## Summary

Create a founder-led software engineering, AI and automation website for founders, CTOs and operations teams. Lead with a concise explanation of what Gammacoders builds, then give visitors evidence, service details, interactive examples and a way to prepare a project brief.

## Architecture and interfaces

- Build plain HTML, CSS and JavaScript into `dist/` with a dependency-free Node.js generator. Read source copy from `src/content/` and keep layouts, routing and metadata in `scripts/`. The generated website runs on a basic static server.
- Support root and subdirectory hosting with page-relative assets and links. Derive canonical URLs, sitemap, Open Graph metadata, structured data and 404 paths from `SITE_URL`.
- Generate the homepage, service and solution directories and details, Our Work, Case Studies, Insights, Gamma Labs, About, Contact, legal review drafts and a custom 404. Use source-backed claims and reserve insufficiently documented items for editorial review.
- Build a dark design system with the requested typefaces and palette, responsive bento composition, original SVG brand assets and a technical network illustration. Use progressive enhancement for menus, search, diagram stages and inquiry controls.
- Keep demos deterministic and client-side. Include RAG keyword matching, MCP schema and role simulation, workflow approval and retry paths, agent orchestration, database benchmark toggles, automation ROI and an architecture explorer.
- Generate a copyable project inquiry in the browser. Reserve external submission for a future approved contact destination. Keep contact data out of storage and requests.

## Delivery sequence

1. Inventory the brief and founder evidence. Define routes, tokens, copy and asset conventions.
2. Build the static generator, page shells, navigation, footer and homepage.
3. Deliver service and solution pages, prior work, case studies, editorial content and company pages.
4. Add and test Gamma Labs and the copyable project brief.
5. Validate static output and production-style subdirectory paths. Review accessibility, layout, browser compatibility and performance. Record test results and remaining release inputs.

## Acceptance criteria

- Build and serve the site locally with Node.js and a static HTTP server. Essential content and links remain usable with JavaScript disabled.
- Internal routes, assets, fragments and structured metadata validate. Draft case studies stay outside the generated site.
- Test keyboard navigation, responsive layouts from 320px to ultrawide, reduced motion, filtering, contact validation and all demos. Cover ROI zero and negative savings, MCP permission denials, and approval and retry paths.
- Measure representative mobile Lighthouse scores against the target of 95 in each category and record actual scores in `docs/PROGRESS.md`.

## Launch defaults

- Dark theme, static build and copy-only contact are the approved first-release choices.
- Founder experience and reported outcomes are attributed to the public portfolio. [Bhavesh Saluja’s public portfolio](https://bhaveshsaluja.xyz/)
- Legal copy is excluded from search indexing pending owner review. Set the production domain before deploying. Keep hosting separate from the build.
