# AlterX brand identity

**Live:** https://alterx-brand-identity.vercel.app/ · Sister site: https://alterx-interface-v1-0.vercel.app/

The public website for the AlterX brand kit: how the brand looks and how to use it, with live tools and downloads. It covers the brand only. Components, app screens and bots are on the sister site, [AlterX Interface](https://alterx-interface-v1-0.vercel.app/).

| Page | URL | What is on it |
| --- | --- | --- |
| Index | `/` | The living mark, the one-line description, the chapter index |
| Logo | `/logo/` | Construction, the living mark (interactive), lockups, colour versions, clearspace and minimum size, playground, misuse, app icon |
| Colour | `/colour/` | Palette with hex, RGB and HSL, proportion, tokens (click to copy), WCAG contrast with a pair checker, light and dark, the app's dark palette |
| Typography | `/typography/` | Chillax, Switzer and Azeret Mono specimens, a live tester, the scale, pairing rules, numbers in Switzer |
| Imagery | `/imagery/` | Ice, glass, stone, mist; the four photo grades with a compare slider; the transmission field lab; do and don't |
| Motion | `/motion/` | The mark's four states, its springs (with a plot), the field's build and gather, timing, reduced motion |
| Applications | `/applications/` | Billboard and posters, social posts, business cards, email signature builder, brand reel |
| Downloads | `/downloads/` | Full kit zip, logo PNGs, tokens as CSS, JSON and Tailwind, fonts and licences, photography and credits, the reel |

Light and dark themes (follows the system the first time, then the switch in the header), phone to desktop, and `prefers-reduced-motion` is respected everywhere.

## How it is built

Plain HTML, CSS and JavaScript. No framework and no build step on Vercel: the finished site is committed in `site/`.

```
src/pages/     one HTML file per page (content only)
src/css/       site.css
src/js/        site.js (shared), one script per page, and mark.js / field.js copied unchanged from the brand book
tools/build.py builds site/ from src/ and assets/
assets/        fonts, logo images, photos and the reel (the originals)
source/        the old brand book and app, kept for reference only; not deployed
site/          the built site that Vercel serves
```

`tools/build.py` also makes the derived files:

- **Logo files** in `site/assets/logo/`. The glass versions are the original PNGs, byte for byte. The stacked lockup is cut from the horizontal lockup's own pixels and restacked at the same scale with the same 50-unit gap. Flat black and flat white are the same pixels with the colour set to Ink or Paper and the transparency kept. Nothing is redrawn. There are no SVGs: there is no vector master, and tracing the glass would change it.
- **Tokens** in `site/downloads/tokens/` (CSS, JSON, Tailwind preset), all from one list in `build.py`, and `site/js/data.js`, which the pages read, so the site and the downloads always agree.
- **The kit zip**, `site/downloads/alterx-brand-kit.zip`: logos, photos, tokens, the reel and a README. Fonts are not included; their licences point to the source.

To change the colours, type scale, photos or credits, edit the lists at the top of `tools/build.py`, then rebuild.

## Run it locally

Needs Python 3.9 or later with Pillow and NumPy for the build (`pip install pillow numpy`).

```
python3 tools/build.py              # rebuild site/ (only needed after editing src/ or assets/)
python3 -m http.server 8000 -d site # then open http://localhost:8000
```

Any static file server works; serve the `site` folder.

## Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Leave the framework preset as **Other** and change nothing else: `vercel.json` already sets the output directory to `site`, with clean URLs.
3. Deploy. From then on every push to `main` deploys automatically.

Remember to run `python3 tools/build.py` and commit `site/` after editing anything in `src/` or `assets/`.

## Rules the site follows

- Name: AlterX. The logo files and `mark.js` are used exactly as supplied.
- Ink `#090B0A`, Paper `#F5F6F3`, and Mint `#35EFC0` as the only accent. No yellow, no gradients, no glass panels, blur or glow.
- Chillax for headings and reading, Switzer for numbers, Azeret Mono for small labels and code.

## Credits

Photography from Unsplash, used under the Unsplash License and graded for AlterX; photographers are credited on the Downloads page. Chillax and Switzer by Indian Type Foundry (ITF Free Font License, Fontshare). Azeret Mono by Displaay (SIL Open Font License 1.1).
