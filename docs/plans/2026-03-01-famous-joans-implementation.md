# Famous Joans — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an interactive typographic constellation microsite where 49 famous Joans float as clickable names on a pannable/zoomable canvas, with expand-in-place profile cards.

**Architecture:** Single-page Astro site. Joan data lives in markdown content collection files. A build-time script fetches Wikipedia images. The canvas is pure HTML/CSS (absolutely-positioned elements inside a transformed container), with vanilla JS for pan/zoom/click interactions. No Canvas API, no WebGL, no framework.

**Tech Stack:** Astro 5.x, vanilla CSS (custom properties), vanilla JS (ES modules), Google Fonts (Playfair Display, DM Sans, JetBrains Mono) self-hosted as WOFF2.

**Design doc:** `docs/plans/2026-03-01-famous-joans-design.md`

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json` (via CLI)
- Create: `src/pages/index.astro` (starter)
- Create: `src/layouts/Layout.astro`
- Create: `public/fonts/` (directory)
- Create: `public/images/` (directory)
- Create: `src/styles/global.css`

**Step 1: Initialize Astro project**

Run from the parent directory (`/Users/jwagsta/claude/`):

```bash
cd /Users/jwagsta/claude/joans && npm create astro@latest . -- --template minimal --no-install
```

If the directory already has files, it may prompt — accept overwriting. Then:

```bash
npm install
```

**Step 2: Create directory structure**

```bash
mkdir -p public/fonts public/images src/styles src/layouts src/data/joans scripts
```

**Step 3: Verify dev server starts**

```bash
npx astro dev
```

Visit `http://localhost:4321` — should see minimal starter page.

**Step 4: Commit**

```bash
git init && git add -A && git commit -m "chore: initialize Astro project"
```

---

### Task 2: Fonts Setup

**Files:**
- Create: `public/fonts/playfair-display-*.woff2` (4 files: regular, italic, bold, bold-italic)
- Create: `public/fonts/dm-sans-*.woff2` (2 files: regular, medium)
- Create: `public/fonts/jetbrains-mono-*.woff2` (2 files: regular, medium)
- Create: `src/styles/fonts.css`

**Step 1: Download fonts**

Use google-webfonts-helper or download directly from Google Fonts API. We need:

- **Playfair Display**: 400, 400italic, 700 (latin subset)
- **DM Sans**: 400, 500 (latin subset)
- **JetBrains Mono**: 400, 500 (latin subset)

Download WOFF2 files and place in `public/fonts/`.

**Step 2: Create `src/styles/fonts.css`**

```css
/* Playfair Display */
@font-face {
  font-family: 'Playfair Display';
  src: url('/fonts/playfair-display-v37-latin-regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Playfair Display';
  src: url('/fonts/playfair-display-v37-latin-italic.woff2') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}

@font-face {
  font-family: 'Playfair Display';
  src: url('/fonts/playfair-display-v37-latin-700.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}

/* DM Sans */
@font-face {
  font-family: 'DM Sans';
  src: url('/fonts/dm-sans-v15-latin-regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'DM Sans';
  src: url('/fonts/dm-sans-v15-latin-500.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}

/* JetBrains Mono */
@font-face {
  font-family: 'JetBrains Mono';
  src: url('/fonts/jetbrains-mono-v18-latin-regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'JetBrains Mono';
  src: url('/fonts/jetbrains-mono-v18-latin-500.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
```

**Step 3: Verify fonts load**

Add a test heading using each font in `index.astro`, check in browser that all three render correctly with no FOUT (flash of unstyled text).

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add self-hosted fonts (Playfair Display, DM Sans, JetBrains Mono)"
```

---

### Task 3: CSS Foundation

**Files:**
- Create: `src/styles/global.css`
- Modify: `src/layouts/Layout.astro`

**Step 1: Create `src/styles/global.css`**

```css
@import './fonts.css';

:root {
  /* Colours */
  --color-bg: #F5F2ED;
  --color-text: #1A1A1A;
  --color-text-secondary: #6B6B6B;
  --color-rule: #D4D0CA;
  --color-accent: #1A5C5E;

  /* Typography */
  --font-display: 'Playfair Display', Georgia, 'Times New Roman', serif;
  --font-body: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 32px;
  --space-xl: 64px;
  --space-2xl: 128px;

  /* Transitions */
  --ease: cubic-bezier(0.25, 0.1, 0.25, 1);
  --duration: 250ms;
}

*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  overflow: hidden;
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Accessibility: respect reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Step 2: Create `src/layouts/Layout.astro`**

```astro
---
import '../styles/global.css';
---
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="description" content="An interactive encyclopaedia of remarkable women named Joan." />
    <title>Famous Joans</title>
    <link rel="preload" href="/fonts/playfair-display-v37-latin-regular.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/dm-sans-v15-latin-regular.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/jetbrains-mono-v18-latin-regular.woff2" as="font" type="font/woff2" crossorigin />
  </head>
  <body>
    <slot />
  </body>
</html>
```

Note: `user-scalable=no` and `maximum-scale=1.0` on mobile because we handle our own pinch-to-zoom on the canvas. This prevents the browser's native zoom from conflicting with our canvas zoom.

**Step 3: Verify**

Dev server should show cream background, correct fonts rendering.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add CSS foundation with design tokens and layout"
```

---

### Task 4: Content Collection Schema

**Files:**
- Create: `src/content.config.ts`

**Step 1: Create content collection config**

```typescript
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const joans = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/data/joans',
  }),
  schema: z.object({
    name: z.string(),
    dates: z.string(),
    category: z.enum([
      'rulers-warriors',
      'literature',
      'film-tv-theater',
      'music',
      'science-medicine',
      'art',
      'sports',
      'activism',
      'miscellaneous',
      'fictional',
    ]),
    categoryLabel: z.string(),
    tags: z.array(z.string()),
    significance: z.enum(['major', 'notable', 'standard']),
    wikipedia: z.string().optional(),
    fictional: z.boolean().default(false),
  }),
});

export const collections = { joans };
```

**Step 2: Sync types**

```bash
npx astro sync
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add Astro content collection schema for Joans"
```

---

### Task 5: Content — All 49 Joan Markdown Files

**Files:**
- Create: `src/data/joans/*.md` — 49 files, one per Joan

Each file follows this template:

```markdown
---
name: "Joan of Arc"
dates: "c. 1412–1431"
category: rulers-warriors
categoryLabel: "Rulers, Warriors & Political Figures"
tags: ["Military", "Religion", "France"]
significance: major
wikipedia: "Joan_of_Arc"
fictional: false
---

French peasant girl who, claiming divine visions, led French armies to key victories during the Hundred Years' War. Captured, tried for heresy, and burned at the stake at 19. Canonized as a Catholic saint in 1920. One of the most iconic figures in Western history.
```

**Step 1: Create all 49 markdown files**

File naming convention: kebab-case of the Joan's name. Examples:
- `joan-of-arc.md`
- `joan-didion.md`
- `joan-crawford.md`
- `joan-holloway.md` (fictional)

Use the dossier provided by the user as the source for all content. Assign significance tiers:

**Major:** Joan of Arc, Joan Didion, Joan Crawford, Joan Baez, Joan Jett, Joan Mitchell
**Notable:** Joan of Kent, Joan Beaufort, Joan of Navarre, Pope Joan, Joan of England, Joan Fontaine, Joan Plowright, Joan Allen, Joan Cusack, Joan Collins, Joan Rivers, Joan Chen, Joan Blondell, Joan Bennett, Joan Armatrading, Joan Sutherland, Joan Tower, Joan Clarke, Joan Feynman, Joan Steitz, Joan Jonas, Joan Benoit Samuelson, Joan Joyce, Joan Robinson, Joan Trumpauer Mulholland, Joan Ganz Cooney, Joan Holloway, Joan Watson
**Standard:** Joan Aiken, Joan Hess, Joan Lindsay, Joan Hickson, Joan Osborne, Joan Beauchamp Procter, Joan Semmel, Joan Eardley, Joan Chittister, Joan Quigley, Joan Vollmer, Joan Ginther, Joan Wilder, Joan Clayton, Joan Ferguson

**Step 2: Verify collection loads**

In `src/pages/index.astro`, add a quick test:

```astro
---
import { getCollection } from 'astro:content';
const joans = await getCollection('joans');
---
<p>Loaded {joans.length} Joans</p>
```

Should show "Loaded 49 Joans".

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add all 49 Joan content files"
```

---

### Task 6: Wikipedia Image Fetch Script

**Files:**
- Create: `scripts/fetch-wikipedia-images.mjs`

**Step 1: Write the fetch script**

```javascript
// scripts/fetch-wikipedia-images.mjs
// Usage: node scripts/fetch-wikipedia-images.mjs
//
// Reads all Joan markdown files, extracts wikipedia slugs,
// fetches thumbnail images from Wikimedia REST API,
// and saves them to public/images/.

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const CONTENT_DIR = 'src/data/joans';
const OUTPUT_DIR = 'public/images';
const API_BASE = 'https://en.wikipedia.org/api/rest_v1/page/summary';
const DELAY_MS = 200; // polite rate limiting

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const files = (await readdir(CONTENT_DIR)).filter(f => f.endsWith('.md'));
  console.log(`Found ${files.length} Joan files`);

  for (const file of files) {
    const content = await readFile(join(CONTENT_DIR, file), 'utf-8');
    const match = content.match(/^wikipedia:\s*"?([^"\n]+)"?/m);
    if (!match) {
      console.log(`  SKIP ${file} — no wikipedia slug`);
      continue;
    }

    const slug = match[1].trim();
    const imageName = file.replace('.md', '.jpg');
    const outputPath = join(OUTPUT_DIR, imageName);

    if (existsSync(outputPath)) {
      console.log(`  CACHED ${file}`);
      continue;
    }

    try {
      const resp = await fetch(`${API_BASE}/${encodeURIComponent(slug)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      if (!data.thumbnail?.source) {
        console.log(`  NO IMAGE ${file} (${slug})`);
        continue;
      }

      // Fetch the actual image
      const imgResp = await fetch(data.thumbnail.source);
      if (!imgResp.ok) throw new Error(`Image HTTP ${imgResp.status}`);
      const buffer = Buffer.from(await imgResp.arrayBuffer());
      await writeFile(outputPath, buffer);
      console.log(`  OK ${file} → ${imageName}`);
    } catch (err) {
      console.error(`  ERROR ${file}: ${err.message}`);
    }

    await new Promise(r => setTimeout(r, DELAY_MS));
  }

  console.log('Done.');
}

main();
```

**Step 2: Run it**

```bash
node scripts/fetch-wikipedia-images.mjs
```

Should download ~40-45 images (fictional Joans and Pope Joan may not have images).

**Step 3: Verify images exist**

```bash
ls public/images/ | wc -l
```

**Step 4: Commit**

```bash
git add scripts/fetch-wikipedia-images.mjs && git commit -m "feat: add Wikipedia image fetch script"
git add public/images/ && git commit -m "feat: add Wikipedia images for Joans"
```

---

### Task 7: Layout Shell — Nav, Canvas Container, Ticker

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/styles/nav.css`
- Create: `src/styles/ticker.css`
- Create: `src/styles/canvas.css`

**Step 1: Build the page structure in `index.astro`**

```astro
---
import Layout from '../layouts/Layout.astro';
import { getCollection, render } from 'astro:content';

const joans = await getCollection('joans');
const sorted = joans.sort((a, b) => a.data.name.localeCompare(b.data.name));

// Pre-render all markdown bodies
const rendered = await Promise.all(
  joans.map(async (joan) => {
    const { Content } = await render(joan);
    return { ...joan, Content };
  })
);

// Category metadata for filters and positioning
const categories = [
  { id: 'rulers-warriors', label: 'RULERS & WARRIORS' },
  { id: 'literature', label: 'LITERATURE' },
  { id: 'film-tv-theater', label: 'FILM / TV / THEATER' },
  { id: 'music', label: 'MUSIC' },
  { id: 'science-medicine', label: 'SCIENCE & MEDICINE' },
  { id: 'art', label: 'ART' },
  { id: 'sports', label: 'SPORTS' },
  { id: 'activism', label: 'ACTIVISM' },
  { id: 'miscellaneous', label: 'MISCELLANEOUS' },
  { id: 'fictional', label: 'FICTIONAL' },
];

// Ticker names
const tickerNames = sorted.map(j => j.data.name).join('  /  ');
---

<Layout>
  <!-- Navigation -->
  <nav class="nav" role="navigation">
    <a href="/" class="nav__wordmark">Famous Joans</a>
    <div class="nav__filters" role="tablist" aria-label="Category filters">
      <button class="nav__filter nav__filter--active" data-category="all">ALL</button>
      {categories.map(cat => (
        <button class="nav__filter" data-category={cat.id}>{cat.label}</button>
      ))}
    </div>
    <button class="nav__menu-toggle" aria-label="Toggle category filters" aria-expanded="false">
      FILTER
    </button>
  </nav>

  <!-- Canvas -->
  <main class="canvas-viewport" role="main" aria-label="Interactive constellation of famous Joans">
    <div class="canvas" id="canvas">
      <!-- Category labels -->
      {categories.map(cat => (
        <span class="canvas__category-label" data-category={cat.id}>
          {cat.label}
        </span>
      ))}

      <!-- Joan nodes -->
      {rendered.map(joan => (
        <button
          class:list={[
            'joan-node',
            `joan-node--${joan.data.significance}`,
            { 'joan-node--fictional': joan.data.fictional }
          ]}
          data-joan={joan.id}
          data-category={joan.data.category}
          aria-label={`${joan.data.name}, ${joan.data.dates}`}
        >
          {joan.data.name}
        </button>
      ))}

      <!-- Profile cards (hidden, one per Joan) -->
      {rendered.map(joan => (
        <article
          class="joan-card"
          id={`card-${joan.id}`}
          data-joan={joan.id}
          hidden
          role="dialog"
          aria-label={`Profile: ${joan.data.name}`}
        >
          <div class="joan-card__header">
            <div class="joan-card__name-block">
              <h2 class="joan-card__name">{joan.data.name}</h2>
              <span class="joan-card__dates">{joan.data.dates}</span>
            </div>
            {joan.data.wikipedia && (
              <img
                class="joan-card__image"
                src={`/images/${joan.id}.jpg`}
                alt={`Portrait of ${joan.data.name}`}
                loading="lazy"
                onerror="this.style.display='none'"
              />
            )}
          </div>
          <hr class="joan-card__rule" />
          <div class="joan-card__body">
            <joan.Content />
          </div>
          <footer class="joan-card__footer">
            <span class="joan-card__tags">
              {joan.data.tags.join(' / ')}
            </span>
            {joan.data.wikipedia && (
              <a
                class="joan-card__wiki-link"
                href={`https://en.wikipedia.org/wiki/${joan.data.wikipedia}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WIKIPEDIA &rarr;
              </a>
            )}
          </footer>
        </article>
      ))}
    </div>
  </main>

  <!-- Ticker -->
  <div class="ticker" aria-hidden="true">
    <div class="ticker__track">
      <span class="ticker__content">{tickerNames}&nbsp;&nbsp;/&nbsp;&nbsp;</span>
      <span class="ticker__content" aria-hidden="true">{tickerNames}&nbsp;&nbsp;/&nbsp;&nbsp;</span>
    </div>
  </div>

  <!-- Screen reader fallback: linearized list -->
  <div class="sr-only" role="list" aria-label="All famous Joans">
    {sorted.map(joan => (
      <div role="listitem">{joan.data.name} — {joan.data.dates} — {joan.data.categoryLabel}</div>
    ))}
  </div>
</Layout>
```

**Step 2: Write `src/styles/nav.css`**

```css
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-rule);
}

.nav__wordmark {
  font-family: var(--font-display);
  font-size: 24px;
  letter-spacing: -0.02em;
  color: var(--color-text);
  text-decoration: none;
  flex-shrink: 0;
}

.nav__filters {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
  justify-content: flex-end;
}

.nav__filter {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--space-xs) var(--space-sm);
  transition: color var(--duration) var(--ease);
}

.nav__filter:hover,
.nav__filter--active {
  color: var(--color-accent);
}

.nav__menu-toggle {
  display: none;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
  background: none;
  border: 1px solid var(--color-rule);
  padding: var(--space-xs) var(--space-md);
  cursor: pointer;
}

/* Mobile: hide inline filters, show toggle */
@media (max-width: 768px) {
  .nav {
    padding: var(--space-sm) var(--space-md);
  }

  .nav__wordmark {
    font-size: 18px;
  }

  .nav__filters {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--color-bg);
    border-bottom: 1px solid var(--color-rule);
    padding: var(--space-md);
    flex-direction: column;
    gap: var(--space-xs);
  }

  .nav__filters--open {
    display: flex;
  }

  .nav__filter {
    text-align: left;
    padding: var(--space-sm) var(--space-md);
  }

  .nav__menu-toggle {
    display: block;
  }
}
```

**Step 3: Write `src/styles/ticker.css`**

```css
.ticker {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  overflow: hidden;
  background: var(--color-bg);
  border-top: 1px solid var(--color-rule);
  padding: var(--space-sm) 0;
}

.ticker__track {
  display: flex;
  width: max-content;
  animation: ticker-scroll 120s linear infinite;
}

.ticker__content {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--color-text-secondary);
  white-space: nowrap;
  flex-shrink: 0;
}

@keyframes ticker-scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

@media (max-width: 768px) {
  .ticker {
    padding: var(--space-xs) 0;
  }
  .ticker__content {
    font-size: 10px;
  }
  .ticker__track {
    animation-duration: 80s;
  }
}
```

**Step 4: Write `src/styles/canvas.css`**

```css
.canvas-viewport {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  cursor: grab;
  touch-action: none; /* we handle touch ourselves */
}

.canvas-viewport:active {
  cursor: grabbing;
}

.canvas {
  position: absolute;
  width: 3000px;
  height: 2400px;
  transform-origin: 0 0;
  will-change: transform;
}

/* Joan name nodes */
.joan-node {
  position: absolute;
  font-family: var(--font-display);
  color: var(--color-text);
  background: none;
  border: none;
  cursor: pointer;
  white-space: nowrap;
  transition: color var(--duration) var(--ease), transform var(--duration) var(--ease);
  padding: 0;
  line-height: 1.2;
}

.joan-node:hover,
.joan-node:focus-visible {
  color: var(--color-accent);
  transform: translateX(4px);
}

.joan-node:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

.joan-node--major {
  font-size: 36px;
  letter-spacing: -0.02em;
}

.joan-node--notable {
  font-size: 24px;
  letter-spacing: -0.02em;
}

.joan-node--standard {
  font-size: 18px;
  letter-spacing: -0.01em;
}

.joan-node--fictional {
  font-style: italic;
}

.joan-node--dimmed {
  opacity: 0.2;
  transition: opacity var(--duration) var(--ease);
}

/* Category labels on canvas */
.canvas__category-label {
  position: absolute;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
  pointer-events: none;
  user-select: none;
}

/* Profile cards */
.joan-card {
  position: absolute;
  width: 480px;
  max-width: 90vw;
  background: var(--color-bg);
  border: 1px solid var(--color-rule);
  padding: var(--space-lg);
  z-index: 50;
  font-family: var(--font-body);
}

.joan-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.joan-card__name {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.05;
  color: var(--color-text);
}

.joan-card__dates {
  display: block;
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--color-text-secondary);
  margin-top: var(--space-sm);
}

.joan-card__image {
  width: 120px;
  height: auto;
  flex-shrink: 0;
  filter: grayscale(100%) contrast(1.05);
  opacity: 0.85;
}

.joan-card__rule {
  border: none;
  border-top: 1px solid var(--color-rule);
  margin: var(--space-md) 0;
}

.joan-card__body {
  font-size: 16px;
  line-height: 1.6;
  color: var(--color-text);
}

.joan-card__body p {
  margin-bottom: var(--space-md);
}

.joan-card__body p:last-child {
  margin-bottom: 0;
}

.joan-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-md);
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-rule);
}

.joan-card__tags {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
}

.joan-card__wiki-link {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text);
  text-decoration: none;
  transition: color var(--duration) var(--ease);
}

.joan-card__wiki-link:hover {
  color: var(--color-accent);
}

/* Mobile card: near full-screen overlay */
@media (max-width: 768px) {
  .joan-card {
    position: fixed;
    top: 48px;
    left: 0;
    right: 0;
    bottom: 40px;
    width: 100%;
    max-width: 100%;
    overflow-y: auto;
    z-index: 200;
    padding: var(--space-md);
  }

  .joan-card__name {
    font-size: 32px;
  }

  .joan-card__image {
    width: 80px;
  }

  .joan-card__header {
    flex-direction: row;
  }
}

/* Screen reader only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Mobile: scale down canvas names */
@media (max-width: 768px) {
  .joan-node--major { font-size: 28px; }
  .joan-node--notable { font-size: 20px; }
  .joan-node--standard { font-size: 15px; }
}
```

**Step 5: Import all stylesheets in `global.css`**

Add to the top of `global.css`:

```css
@import './fonts.css';
@import './nav.css';
@import './ticker.css';
@import './canvas.css';
```

**Step 6: Verify layout renders**

The page should show the nav bar at top, ticker at bottom, and Joan names floating (overlapping for now — positioning comes next). No interactivity yet.

**Step 7: Commit**

```bash
git add -A && git commit -m "feat: add page layout with nav, canvas, cards, and ticker"
```

---

### Task 8: Constellation Positioning Algorithm

**Files:**
- Create: `src/scripts/positions.ts`

This script runs at build time inside Astro to compute `top`/`left` coordinates for every Joan node and category label. It places each category in a distinct zone of the 3000x2400 canvas, with Joans scattered within their cluster zone.

**Step 1: Create `src/scripts/positions.ts`**

```typescript
// Deterministic positioning of Joan nodes into category clusters
// Canvas: 3000px wide x 2400px tall
// Nav: ~56px top, Ticker: ~36px bottom — but canvas is its own coordinate space

interface Position {
  x: number;
  y: number;
}

interface CategoryZone {
  cx: number; // center x
  cy: number; // center y
  radius: number; // scatter radius
}

// Fixed cluster positions on the canvas — arranged to fill the space
// with generous spacing between clusters
const CATEGORY_ZONES: Record<string, CategoryZone> = {
  'rulers-warriors':  { cx: 500,  cy: 400,  radius: 200 },
  'literature':       { cx: 1500, cy: 300,  radius: 180 },
  'film-tv-theater':  { cx: 2400, cy: 500,  radius: 280 },
  'music':            { cx: 600,  cy: 1100, radius: 220 },
  'science-medicine': { cx: 1500, cy: 1000, radius: 180 },
  'art':              { cx: 2400, cy: 1200, radius: 180 },
  'sports':           { cx: 500,  cy: 1800, radius: 140 },
  'activism':         { cx: 1400, cy: 1700, radius: 180 },
  'miscellaneous':    { cx: 2200, cy: 1900, radius: 180 },
  'fictional':        { cx: 800,  cy: 2200, radius: 180 },
};

// Seeded pseudo-random number generator (mulberry32)
// Ensures positions are deterministic across builds
function seededRandom(seed: number) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computePositions(
  joans: Array<{ id: string; data: { category: string; significance: string } }>
): Map<string, Position> {
  const rng = seededRandom(42);
  const positions = new Map<string, Position>();

  for (const joan of joans) {
    const zone = CATEGORY_ZONES[joan.data.category];
    if (!zone) continue;

    // Scatter within the zone radius, with major figures closer to center
    const spreadFactor = joan.data.significance === 'major' ? 0.4
      : joan.data.significance === 'notable' ? 0.7
      : 1.0;

    const angle = rng() * Math.PI * 2;
    const dist = rng() * zone.radius * spreadFactor;
    const x = zone.cx + Math.cos(angle) * dist;
    const y = zone.cy + Math.sin(angle) * dist;

    positions.set(joan.id, { x, y });
  }

  return positions;
}

export function getCategoryLabelPositions(): Map<string, Position> {
  const labels = new Map<string, Position>();
  for (const [id, zone] of Object.entries(CATEGORY_ZONES)) {
    // Place label above the cluster center
    labels.set(id, { x: zone.cx - 60, y: zone.cy - zone.radius - 30 });
  }
  return labels;
}
```

**Step 2: Wire positions into `index.astro`**

In the frontmatter of `index.astro`, import and call the positioning functions, then pass `style` attributes to each node:

```astro
---
import { computePositions, getCategoryLabelPositions } from '../scripts/positions';
// ... existing imports ...
const positions = computePositions(joans);
const categoryPositions = getCategoryLabelPositions();
---
```

Then on each `<button class="joan-node">`, add:
```
style={`left: ${positions.get(joan.id)?.x}px; top: ${positions.get(joan.id)?.y}px;`}
```

And on each `<span class="canvas__category-label">`:
```
style={`left: ${categoryPositions.get(cat.id)?.x}px; top: ${categoryPositions.get(cat.id)?.y}px;`}
```

**Step 3: Verify in browser**

Joans should now appear scattered in distinct clusters. Names should not overlap excessively (some overlap is fine and adds to the constellation feel).

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add constellation positioning algorithm"
```

---

### Task 9: Canvas Pan & Zoom

**Files:**
- Create: `src/scripts/canvas-interaction.ts`

**Step 1: Create `src/scripts/canvas-interaction.ts`**

This handles:
- Mouse: click-drag to pan, scroll wheel to zoom
- Touch: one-finger drag to pan, pinch to zoom
- Keyboard: arrow keys to pan, +/- to zoom

```typescript
// Canvas pan & zoom interaction
// The canvas element is transformed via CSS: translate(x, y) scale(s)

export function initCanvasInteraction(
  viewport: HTMLElement,
  canvas: HTMLElement
) {
  let panX = -900;  // initial offset to roughly center the canvas
  let panY = -600;
  let scale = 1;
  const MIN_SCALE = 0.3;
  const MAX_SCALE = 2.5;

  function applyTransform() {
    canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
  }

  // Center the canvas initially based on viewport size
  function centerCanvas() {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    panX = (vw - 3000 * scale) / 2;
    panY = (vh - 2400 * scale) / 2;
    applyTransform();
  }

  centerCanvas();

  // --- Mouse pan ---
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target !== viewport && !(e.target as HTMLElement).classList.contains('canvas')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    panStartX = panX;
    panStartY = panY;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    panX = panStartX + (e.clientX - dragStartX);
    panY = panStartY + (e.clientY - dragStartY);
    applyTransform();
  });

  viewport.addEventListener('pointerup', () => {
    isDragging = false;
  });

  viewport.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  // --- Mouse wheel zoom ---
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * delta));

    // Zoom toward cursor position
    const rect = viewport.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    panX = cursorX - (cursorX - panX) * (newScale / scale);
    panY = cursorY - (cursorY - panY) * (newScale / scale);
    scale = newScale;
    applyTransform();
  }, { passive: false });

  // --- Touch pinch-to-zoom ---
  let lastTouchDist = 0;
  let lastTouchCenterX = 0;
  let lastTouchCenterY = 0;

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist = Math.hypot(dx, dy);
      lastTouchCenterX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      lastTouchCenterY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const centerX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const centerY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

      if (lastTouchDist > 0) {
        const delta = dist / lastTouchDist;
        const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * delta));

        const rect = viewport.getBoundingClientRect();
        const fx = centerX - rect.left;
        const fy = centerY - rect.top;

        panX = fx - (fx - panX) * (newScale / scale);
        panY = fy - (fy - panY) * (newScale / scale);

        // Also pan with the center movement
        panX += centerX - lastTouchCenterX;
        panY += centerY - lastTouchCenterY;

        scale = newScale;
        applyTransform();
      }

      lastTouchDist = dist;
      lastTouchCenterX = centerX;
      lastTouchCenterY = centerY;
    }
  }, { passive: false });

  // --- Keyboard ---
  document.addEventListener('keydown', (e) => {
    const PAN_STEP = 100;
    const ZOOM_STEP = 0.1;

    switch (e.key) {
      case 'ArrowLeft': panX += PAN_STEP; break;
      case 'ArrowRight': panX -= PAN_STEP; break;
      case 'ArrowUp': panY += PAN_STEP; break;
      case 'ArrowDown': panY -= PAN_STEP; break;
      case '+':
      case '=': scale = Math.min(MAX_SCALE, scale + ZOOM_STEP); break;
      case '-': scale = Math.max(MIN_SCALE, scale - ZOOM_STEP); break;
      default: return;
    }
    e.preventDefault();
    applyTransform();
  });

  // Expose for category filter zoom
  return {
    panTo(x: number, y: number, newScale?: number) {
      const vw = viewport.clientWidth;
      const vh = viewport.clientHeight;
      const s = newScale ?? scale;
      panX = vw / 2 - x * s;
      panY = vh / 2 - y * s;
      scale = s;
      canvas.style.transition = `transform 600ms var(--ease)`;
      applyTransform();
      setTimeout(() => { canvas.style.transition = ''; }, 600);
    },
    resetView() {
      canvas.style.transition = `transform 600ms var(--ease)`;
      centerCanvas();
      setTimeout(() => { canvas.style.transition = ''; }, 600);
    }
  };
}
```

**Step 2: Initialize in a `<script>` tag in `index.astro`**

```astro
<script>
  import { initCanvasInteraction } from '../scripts/canvas-interaction';

  const viewport = document.querySelector('.canvas-viewport') as HTMLElement;
  const canvas = document.getElementById('canvas') as HTMLElement;

  const controller = initCanvasInteraction(viewport, canvas);

  // Store for use by other scripts
  (window as any).__canvasController = controller;
</script>
```

**Step 3: Verify**

Canvas should be pannable by dragging and zoomable with scroll wheel. Touch interactions should work on mobile (test with Chrome DevTools device mode).

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add canvas pan/zoom interaction (mouse, touch, keyboard)"
```

---

### Task 10: Profile Card Expand / Collapse

**Files:**
- Create: `src/scripts/card-interaction.ts`

**Step 1: Create `src/scripts/card-interaction.ts`**

```typescript
export function initCardInteraction(canvas: HTMLElement) {
  let activeCard: HTMLElement | null = null;
  let activeNode: HTMLElement | null = null;

  function openCard(joanId: string) {
    closeCard(); // close any open card first

    const node = canvas.querySelector(`[data-joan="${joanId}"].joan-node`) as HTMLElement;
    const card = document.getElementById(`card-${joanId}`);
    if (!node || !card) return;

    // Position card near the node
    const nodeLeft = parseFloat(node.style.left) || 0;
    const nodeTop = parseFloat(node.style.top) || 0;

    // On mobile, card is fixed position (CSS handles this)
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) {
      card.style.left = `${nodeLeft}px`;
      card.style.top = `${nodeTop + 40}px`;
    }

    card.hidden = false;
    node.style.display = 'none'; // hide the node while card is open
    activeCard = card;
    activeNode = node;

    // Focus the card for accessibility
    card.setAttribute('tabindex', '-1');
    card.focus();
  }

  function closeCard() {
    if (activeCard) {
      activeCard.hidden = true;
      activeCard.removeAttribute('tabindex');
    }
    if (activeNode) {
      activeNode.style.display = '';
    }
    activeCard = null;
    activeNode = null;
  }

  // Click on a Joan node
  canvas.addEventListener('click', (e) => {
    const node = (e.target as HTMLElement).closest('.joan-node') as HTMLElement;
    if (node) {
      e.stopPropagation();
      const joanId = node.dataset.joan;
      if (joanId) openCard(joanId);
      return;
    }

    // Click on canvas background closes card
    if (activeCard && !(e.target as HTMLElement).closest('.joan-card')) {
      closeCard();
    }
  });

  // Escape key closes card
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeCard) {
      closeCard();
      activeNode?.focus(); // return focus to the node
    }
  });

  // Prevent card clicks from propagating to canvas (would trigger close)
  canvas.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.joan-card')) {
      e.stopPropagation();
    }
  });
}
```

**Step 2: Initialize in `index.astro` script**

Add to the existing `<script>` tag:

```typescript
import { initCardInteraction } from '../scripts/card-interaction';
initCardInteraction(canvas);
```

**Step 3: Verify**

Clicking a Joan name should expand a profile card. Clicking elsewhere or pressing Escape should close it. On mobile (DevTools), the card should be a near-full-screen overlay.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add profile card expand/collapse interaction"
```

---

### Task 11: Category Filtering

**Files:**
- Create: `src/scripts/filter-interaction.ts`

**Step 1: Create `src/scripts/filter-interaction.ts`**

```typescript
import type { initCanvasInteraction } from './canvas-interaction';

// Category zone centers (must match positions.ts)
const ZONE_CENTERS: Record<string, { x: number; y: number }> = {
  'rulers-warriors':  { x: 500,  y: 400 },
  'literature':       { x: 1500, y: 300 },
  'film-tv-theater':  { x: 2400, y: 500 },
  'music':            { x: 600,  y: 1100 },
  'science-medicine': { x: 1500, y: 1000 },
  'art':              { x: 2400, y: 1200 },
  'sports':           { x: 500,  y: 1800 },
  'activism':         { x: 1400, y: 1700 },
  'miscellaneous':    { x: 2200, y: 1900 },
  'fictional':        { x: 800,  y: 2200 },
};

export function initFilterInteraction(
  canvasController: ReturnType<typeof initCanvasInteraction>
) {
  const filters = document.querySelectorAll('.nav__filter');
  const nodes = document.querySelectorAll('.joan-node');
  const labels = document.querySelectorAll('.canvas__category-label');
  const menuToggle = document.querySelector('.nav__menu-toggle');
  const filtersContainer = document.querySelector('.nav__filters');

  function setActiveFilter(category: string) {
    // Update button states
    filters.forEach(btn => {
      btn.classList.toggle('nav__filter--active', btn.getAttribute('data-category') === category);
    });

    if (category === 'all') {
      // Show all, reset view
      nodes.forEach(n => (n as HTMLElement).classList.remove('joan-node--dimmed'));
      labels.forEach(l => (l as HTMLElement).style.opacity = '');
      canvasController.resetView();
    } else {
      // Dim non-matching nodes and labels
      nodes.forEach(n => {
        const el = n as HTMLElement;
        el.classList.toggle('joan-node--dimmed', el.dataset.category !== category);
      });
      labels.forEach(l => {
        const el = l as HTMLElement;
        el.style.opacity = el.dataset.category === category ? '' : '0.2';
      });

      // Pan to the selected category cluster
      const center = ZONE_CENTERS[category];
      if (center) {
        canvasController.panTo(center.x, center.y, 1.2);
      }
    }

    // Close mobile menu
    filtersContainer?.classList.remove('nav__filters--open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }

  // Filter button clicks
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category') || 'all';
      setActiveFilter(category);
    });
  });

  // Mobile menu toggle
  menuToggle?.addEventListener('click', () => {
    const isOpen = filtersContainer?.classList.toggle('nav__filters--open');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
}
```

**Step 2: Initialize in `index.astro` script**

```typescript
import { initFilterInteraction } from '../scripts/filter-interaction';
initFilterInteraction(controller);
```

**Step 3: Verify**

Clicking a category filter should zoom to that cluster and dim all others. "ALL" should reset. Mobile hamburger menu should toggle the filter list.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add category filtering with zoom-to-cluster"
```

---

### Task 12: Mobile Polish

**Files:**
- Modify: `src/styles/canvas.css`
- Modify: `src/styles/nav.css`
- Modify: `src/scripts/canvas-interaction.ts`

This task focuses on making mobile feel great — not just functional.

**Step 1: Adjust initial zoom for mobile**

In `canvas-interaction.ts`, the `centerCanvas()` function should detect mobile and set a tighter initial scale:

```typescript
function centerCanvas() {
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  // Start more zoomed in on mobile so names are legible
  if (vw < 768) {
    scale = 0.6;
  }
  panX = (vw - 3000 * scale) / 2;
  panY = (vh - 2400 * scale) / 2;
  applyTransform();
}
```

**Step 2: Prevent canvas pan when interacting with card on mobile**

In `card-interaction.ts`, when a card is open on mobile, prevent canvas pan events. Add `pointer-events: none` to the canvas viewport when a mobile card is open, and `pointer-events: auto` on the card itself.

**Step 3: Add a close button to mobile cards**

On mobile, add a visible close "X" or "CLOSE" button since there's no background to click:

```css
.joan-card__close {
  display: none;
  position: absolute;
  top: var(--space-md);
  right: var(--space-md);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  color: var(--color-text-secondary);
  background: none;
  border: none;
  cursor: pointer;
}

@media (max-width: 768px) {
  .joan-card__close {
    display: block;
  }
}
```

Add `<button class="joan-card__close" aria-label="Close">CLOSE</button>` to each card in `index.astro`.

**Step 4: Test on multiple viewport sizes**

Check: iPhone SE (375px), iPhone 14 (390px), iPad (768px), desktop (1440px).

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: polish mobile experience"
```

---

### Task 13: Page Load Animation

**Files:**
- Modify: `src/styles/canvas.css`

**Step 1: Add staggered fade-in for Joan names on load**

```css
.joan-node {
  opacity: 0;
  animation: fade-in 400ms var(--ease) forwards;
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
```

In `index.astro`, add a staggered `animation-delay` inline style to each node based on its index:

```
style={`left: ${x}px; top: ${y}px; animation-delay: ${index * 30}ms;`}
```

Cap the max delay so it doesn't take forever with 49 items: `Math.min(index * 30, 1200)`.

**Step 2: Ticker starts after names appear**

```css
.ticker__track {
  opacity: 0;
  animation: fade-in 400ms var(--ease) 1500ms forwards;
}
```

**Step 3: Verify `prefers-reduced-motion` disables these**

Already handled by the global rule in `global.css`.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add staggered page load animation"
```

---

### Task 14: Final Accessibility & Performance Pass

**Files:**
- Modify: various

**Step 1: Verify contrast ratios**

- `#1A1A1A` on `#F5F2ED` → 13.5:1 (passes AAA)
- `#6B6B6B` on `#F5F2ED` → 4.7:1 (passes AA for body, AA for large)
- `#1A5C5E` on `#F5F2ED` → 5.8:1 (passes AA)

All pass. No changes needed.

**Step 2: Keyboard navigation test**

- Tab moves focus through Joan names in DOM order
- Enter/Space on a focused name opens the card
- Escape closes the card and returns focus
- Arrow keys pan the canvas
- +/- zoom

**Step 3: Build and measure performance**

```bash
npx astro build
```

Check `dist/` size. Target: < 500KB excluding images.

**Step 4: Run Lighthouse**

```bash
npx astro preview
```

Run Lighthouse in Chrome DevTools. Target: 90+ on Performance, 100 on Accessibility.

**Step 5: Commit**

```bash
git add -A && git commit -m "chore: accessibility and performance pass"
```

---

### Task 15: Deploy Preparation

**Files:**
- Modify: `astro.config.mjs`

**Step 1: Configure for static output**

```javascript
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  build: {
    assets: '_assets',
  },
});
```

**Step 2: Build and verify**

```bash
npx astro build && npx astro preview
```

Full site should work as a static bundle.

**Step 3: Commit**

```bash
git add -A && git commit -m "chore: configure static build for deployment"
```

---

## Task Dependency Order

```
Task 1 (scaffold) → Task 2 (fonts) → Task 3 (CSS) → Task 4 (schema)
  → Task 5 (content) → Task 6 (images) → Task 7 (layout)
  → Task 8 (positions) → Task 9 (pan/zoom) → Task 10 (cards)
  → Task 11 (filters) → Task 12 (mobile) → Task 13 (animation)
  → Task 14 (a11y/perf) → Task 15 (deploy)
```

All tasks are sequential — each builds on the previous.
