# Gammacoders

The Gammacoders corporate website includes 41 static pages, seven browser-only engineering demos, and a copyable project inquiry. The generated site and its fonts run locally without credentials or package installation.

## Local preview

Use Node.js 18 or later and Python 3.

```sh
npm run build
npm run preview
```

Open [the local website](http://localhost:8000/). To preview the existing generated files without rebuilding, run `python3 -m http.server 8000 --directory dist`.

## Make changes

| Change | Location |
| --- | --- |
| Services and industry solutions | `src/content/services.json` and `src/content/solutions.json` |
| Projects and case studies | `src/content/work.json` and `src/content/evidence.json` |
| Insights articles | `src/content/articles.json` and `scripts/pages.mjs` for links to founder articles |
| Company identity and public links | `src/content/site.json` |
| Palette, design and brand assets | `src/assets/css/tokens.css` and `src/assets/logos/` |
| Page templates and shared components | `scripts/pages.mjs` and `scripts/ui.mjs` |
| Gamma Labs | `scripts/labs.mjs` and `src/assets/js/lab-models.js` / `labs.js` |

Give pages stable slugs and descriptions. Follow the existing record shapes and run `npm run validate` after editing. Add source-backed claim IDs to work entries and set `status` to `published` when the entry can be attributed. Entries marked `draft` are excluded from the generated site. Original articles carry a Gammacoders editorial byline.

The contact page generates a browser-local project brief. To add a company email or form provider, implement and document an approved transport in `src/assets/js/main.js` and update the contact copy, configuration and privacy page. Keep the copy action as a fallback and distinguish draft creation from delivery.

## Verify and deploy

```sh
npm test
npm run check
SITE_URL=https://your-domain.example/ npm run build -- --production
npm run check
```

Use the real HTTPS site address. Include the project path for a subdirectory deployment, for example `SITE_URL=https://your-account.github.io/gammacoders/`. Upload `dist/` to the host’s publishing directory. On GitHub Pages, publish `dist/` as the static Pages artifact. On Cloudflare Pages or Netlify, use `dist` as the output directory. For shared hosting, copy the contents of `dist/` to the web root or configured subdirectory. Configure `404.html` as the host’s error page when the host does not do so automatically. For a subdirectory deployment, the origin owner controls the root `/robots.txt` and can reference the subdirectory sitemap there.

Browser checks are optional development tools. Install them outside the source tree and run them against the preview.

```sh
npm install --prefix /tmp/gammacoders-qa playwright axe-core
/tmp/gammacoders-qa/node_modules/.bin/playwright install chromium firefox webkit
QA_ROOT=/tmp/gammacoders-qa AXE=1 node tests/browser.mjs
QA_ROOT=/tmp/gammacoders-qa BROWSER=firefox node tests/browser.mjs
QA_ROOT=/tmp/gammacoders-qa BROWSER=webkit node tests/browser.mjs
```

Set `BROWSER_BINARY` to use an existing system browser and `PREVIEW_URL` to test a different preview address. The deployed site ships without these testing dependencies.
