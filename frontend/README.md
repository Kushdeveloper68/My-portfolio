# Kush Pandit: Portfolio (React + Vite)

Seven sections converted 1:1 from the HTML designs, joined by six scroll interludes:

**Hero** → *Ink statement* → **About** → *Ink marquee* → **Services** → *Stamp slam* → **Skills** → *Git log* → **Projects** → *Rewind* → **Journey** → *Meet* → **Contact**
Same CSS, same animations (GSAP, Matter.js, WebGL fluid ink, ScrollTrigger). Content comes from the old portfolio.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in /dist
```

## Images / files you add yourself (in `/public`)
| File | Used by |
|---|---|
| `projectImage/*.webp` | Projects cards (names listed in `public/projectImage/README.txt`) |
| `profilepic.jpg` | About: portrait |
| `heroback.jpg` | Hero: headline pill |
| `developer-kush-resume.pdf` | Contact: Resume button |
| `favicon.png`, `apple-touch-icon.png`, `og-image.png` | tab icon, share card |

Missing pictures never break the layout (fallbacks are built in).

## Change content: only `src/data/portfolio.js`
Profile, socials, projects (`featured: true` = shown, the collage has 6 slots), skills, services (exactly 5), journey chapters + photos, contact (Formspree URL `meoprnge`, rolling words, trail words).

## Interludes (`src/interludes/`)
`InkStatement`, `InkMarquee`, `StampSlam`, `GitLog` come from your 4 HTML files (text/CSS only, no WebGL, so no extra GPU contexts).
`Rewind` (years roll back from your newest project year to `journeyStartYear`) and `Meet` ("Enough about me. Your turn.", two lines meet before Contact) are new: minimal, same fonts and colours, no images. Fix over the original: the *TESTED* stamp circle is now sized to its word.

## Structure
```
src/
  data/portfolio.js        all content
  lib/createFluid.js       the GPU ink simulation (one shared copy; was pasted 7x in the HTML files)
  lib/dom.js, useNearViewport.js
  components/              Navbar, icons, SectionBoundary
  interludes/<Name>/       the 6 scroll transitions (same pattern)
  sections/<Name>/         <Name>.jsx (markup) + <name>.css (scoped) + <name>Engine.js (animation)
```

## How the sections stay out of each other's way
- Every stylesheet is scoped to its own wrapper (`.sec-hero`, `.sec-about`, ...). Classes like `.stage`, `.ch`, `.w`, `.btn` exist in several sections without clashing; `@keyframes` are prefixed.
- Sections with a full-screen fixed canvas (Hero, Skills, Contact) are clipped to their own box, so ink / laptop never draws over a neighbour.
- Heavy WebGL engines (About, Skills, Services, Projects) start when the section is near the screen and free their GPU context when it is far (browsers allow ~16). Journey and Contact keep their ScrollTrigger pins from page load so scroll geometry is stable.
- Each section is wrapped in `SectionBoundary`: if one fails on an old GPU, the rest of the page still renders.

## Notes
- Smooth-scroll lib **Lenis** (old portfolio) is not used: the new sections do their own scroll smoothing and pinning. Add it back only if you want to retest every pinned section.
- Old sections not in the new design (Certificates, Testimonials, Pricing) are gone. Two services (Performance & SEO, plus a 6th) and two projects (Social Media, E-Commerce) are not in the new layouts' fixed slots; their data stays in `portfolio.js` (projects) for easy swapping.
- `StrictMode` is off (dev double-mount would start the engines twice).
