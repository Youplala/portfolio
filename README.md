# Elie’s place, Paris

[Visit the apartment](https://eliebrosset.com/) · [Watch a day go by](https://eliebrosset.com/#tour) · [Read the text version](https://eliebrosset.com/llms.txt)

I’m Elie Brosset. My portfolio is a small 3D apartment that runs on Paris time. Play Parisdle on the computer, take a postcard photo through the window, or put on a record and watch the sun set.

[![The apartment at midday, with a desk, a green sofa and a view over the rooftops of Paris](public/og-image.jpg)](https://eliebrosset.com/)

Drag to rotate, scroll or pinch to zoom, and double-click to reset the view. Move the clock to explore another time of day. **Now** returns to live Paris time. If WebGL is unavailable, the site opens the project list.

## Run locally

Use Node.js 22 and [pnpm](https://pnpm.io/installation). The pnpm version is pinned in [package.json](package.json). No API keys are needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). To preview the production build, run `pnpm build` followed by `pnpm preview`.

## How it works

The site uses plain JavaScript, Three.js and Vite.

| What to change | Where to look |
| --- | --- |
| Page markup, metadata and styles | [index.html](index.html) and [room/styles.css](room/styles.css) |
| Projects and links | [room/catalog.js](room/catalog.js) for the full list and [room/portfolio.js](room/portfolio.js) for the interactive objects |
| Scene, camera and daylight | [room/apartment.js](room/apartment.js) and [room/sun.js](room/sun.js) |
| Music and sound | [room/radio.js](room/radio.js) and [recording credits](public/room/music/credits.md) |
| Résumé | [Markdown version](public/resume.md) and [public PDF link](room/resume.js) |

## Build and deployment

`pnpm build` writes the static site to `dist/`. It [generates `llms.txt`](scripts/llms.mjs) from the project list and Markdown résumé, and [renders CV previews](scripts/preview.mjs) from the public PDF. If the PDF is unavailable, visitors can still open the original links.

[GitHub Actions](.github/workflows/deploy.yml) checks the build on pull requests and pushes to `main`. Production deployments are handled by the Cloudflare Pages Git integration (`elie-brosset-portfolio`) from `main`; the build uses Node.js 22, pnpm 10.34.10, `pnpm build`, and the `dist/` output directory.

