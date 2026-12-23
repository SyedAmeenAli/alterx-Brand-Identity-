# AlterX Brand Identity website: brief

Build a public website for the **AlterX brand kit**: how the brand looks, with live tools and downloads. Deploy it to Vercel. Its sister site is the AlterX Interface site (github.com/SyedAmeenAli/alterx-Interface-v1.0); link to it from the header and the footer.

## Leave out: no business content
No strategy, positioning, problem statement, manifesto, values, personas, audiences, jobs to be done, research, roadmap, metrics, risks, decisions, pricing or market text. If a sentence explains *why the company exists* rather than *how the brand looks and is used*, it does not belong. Also leave out the interface itself (components, app screens, bots, effects): that is the other site.

## What is in this repository
- `source/brand-book/`: the current brand book, **as reference only**. Its `index.html` has the chapters; `app.js` builds the dynamic parts; `mark.js` is the living mark; `field.js` is the transmission field (photo turned into a moving dot grid); `sketch.js` and `vendor/rough.js` draw hand-sketched diagrams; `style.css` has the look; light and dark themes already work. Adapt the chapters Logo, Colour, Typography, Imagery, Applications (visuals only) and Downloads. Do not copy Introduction, Strategy, System, Dashboard, Audiences, Roadmap or the business parts of Voice.
- `source/app/`: the AlterX app, only to take the app's colour values and the app mark from.
- `assets/`: fonts (Chillax 300–600, Switzer 400–600, Azeret Mono, Silkscreen, Pixelify Sans, Tiny5, Jersey 10), logo images (`img/mark.png`, `img/wordmark.png`, `img/wordmark-ink.png`, `img/lockup.png`, `img/app-mark.png`), photos (`photo/*.jpg` with `-t` thumbnails), the brand reel (`video/AlterX-brand-reel.mp4`, poster `img/reel-poster.jpg`).

## Fixed rules (the owner is strict about these)
- Name: **AlterX**. Use the existing logo files and `mark.js` exactly; never redraw, recolour or restyle the logo.
- Palette: ink #090B0A, paper #F5F6F3, **mint #35EFC0 is the only accent**. No yellow. No gradients, glass, blur or glow. Mint is used sparingly: only for "your turn", links and key highlights.
- Type: Chillax for headings and reading, Switzer for numbers, Azeret Mono for small labels and code. No cursive, no other display fonts.
- Editorial and premium: big type, generous white space, real photos, exact numbers. No "AI slop": no stock gradient heroes, sparkles, emoji, 3D blobs or filler copy.
- Plain, exact English.
- Respect `prefers-reduced-motion`.

## Pages
1. **Home**: the living mark large, one sentence ("AlterX is a control room for AI agents. This is how it looks."), a grid of the sections with photos, link to the Interface site.
2. **Logo**: construction (grid, geometry, the four-arm mark), the living mark (interactive, as in `mark.js`), lockups (horizontal, stacked, mark only), clearspace and minimum size, colour versions on ink / paper / mint / photo, a playground (size, colour, background), misuse (with crossed-out examples), app icon.
3. **Colour**: palette with names, hex, RGB and usage; proportion bar (how much of each); tokens (click to copy); contrast pairs with WCAG ratios; light and dark themes; the app's dark palette (#191919 etc.) as a second set.
4. **Typography**: the three typefaces with specimens and weights; a live tester (type your own text, choose size and weight); the type scale; pairing rules; numbers in Switzer.
5. **Imagery**: principles (ice, glass, stone, mist: cold, physical, lit from one side), the photo grades (ink, mint, mist, natural) side by side, the transmission field live demo, do and don't.
6. **Motion**: how the mark and field move, timing, reduced motion.
7. **Applications**: billboards, social posts, business cards, email signature, brand reel (play the video). Visuals only.
8. **Downloads**: logo files (PNG now; generate SVGs only if you can trace them exactly from the PNGs, otherwise do not), colour tokens as CSS, JSON and Tailwind config, font list with licences and links, photos, brand reel, a full zip if possible.

## Build and quality bar
- Static site that Vercel serves with no setup: plain HTML/CSS/JS, or Vite (multi-page). Every page has its own URL. Header with the AlterX wordmark, page links and a light/dark switch. Works on phone, tablet and desktop.
- Test every page with Playwright on desktop and phone, light and dark: no console errors, no sideways scrolling, all demos work. Screenshot every page and look at each screenshot.
- README: what the site is, how to run it, how to deploy.

## Deploy
Push to `main`. The live site is the Vercel project connected to this GitHub repository (the owner imports it once at vercel.com/new; after that every push to `main` deploys). Report the production URL.
