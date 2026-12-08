# /kubecraft page data (Deco design)

The page at `src/pages/kubecraft.astro` reads everything from these files. Edit the data, never the page.

The old page's data is still in `src/data/kubecraft/`. Nothing reads it anymore, but it stays until you decide to delete it.

| File | What it holds | Edit it when |
| --- | --- | --- |
| `meta.json` | headline, badges, section intros, video, hardware intro + totals, build log slugs, contact band, `updated` date | numbers change, the video or résumé is ready |
| `walkthrough.json` | the 10 walkthrough steps | a step changes or a screenshot is ready |
| `hardware.json` | one card per node | a node changes |
| `stack.json` | one row per tool | a tool goes live |
| `capstones.json` | one card per capstone | a capstone starts or finishes |
| `incidents.json` | things that broke | something breaks and you write it up |
| `decisions.json` | ADR rows | you make a decision worth defending |
| `roadmap.json` | 20 goals, each with items | you finish a lesson or exercise |

## Status values

- `stack.json`: `done`, `now`, `next`
- `roadmap.json`: `done`, `doing`, `next`
- `capstones.json`: the text shown on the card, like `BUILDING NOW`, `UP NEXT` or `LATER`. `BUILDING NOW` gets the dark tag.

## Adding a walkthrough screenshot

1. Drop the image into `public/kubecraft/screenshots/`.
2. In `walkthrough.json`, find the step and set its `image.src` to the path, like `"/kubecraft/screenshots/sops-secret.png"`.
3. `image.about` becomes the alt text.

While `src` is empty, the step shows a "coming soon" box. Step 1 uses `"drawing"`, which shows the laptop drawings.

## Video and résumé

- Video: set `video.url` in `meta.json`. While it's empty, the box says "coming soon".
- Résumé: set `contact.resume` in `meta.json`. While it's empty, the button says "coming soon".

## Build logs

The page lists every post with `homelab: kubecraft` in its frontmatter, plus any slug listed in `meta.json` under `buildLogSlugs`.

## Roadmap links

Add `"post": "<blog slug>"` to a roadmap item and its name links to the post.
