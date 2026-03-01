# Famous Joans — Design Document

**Project:** Famous Joans Microsite
**Date:** 2026-03-01
**Status:** Approved

---

## 1. Concept

A typographic constellation — an interactive spatial canvas where the names of famous Joans float in category clusters. The visual language follows And—Now Studio's editorial minimalism: typographic authority, restrained palette, fine rules, monospace metadata. The constellation IS the site — no separate pages.

**One-line vision:** *A typographic monument to remarkable women named Joan, explored as an interactive constellation.*

---

## 2. Core Experience

### The Canvas

- Full-viewport interactive canvas on a warm cream background (`#F5F2ED`)
- Joan names rendered in Playfair Display, scattered across a large pannable/zoomable area
- Names sized by significance across 3 tiers:
  - Major (~36px): Joan of Arc, Joan Didion, Joan Crawford, Joan Baez, Joan Jett, Joan Mitchell
  - Notable (~24px): Joan Clarke, Joan Rivers, Joan Fontaine, Joan Sutherland, Joan Robinson, etc.
  - Others (~18px): remaining Joans
- Category clusters positioned in distinct zones with generous spacing between them
- Monospace category labels ("RULERS & WARRIORS", "MUSIC", etc.) float near each cluster in small caps, muted grey (`#6B6B6B`)
- Fictional Joans distinguished by italic rendering

### Interaction Model

- **Pan:** click-drag on canvas
- **Zoom:** scroll wheel / pinch gesture
- **Hover:** name shifts to teal (`#1A5C5E`), subtle 4px translate
- **Click:** name expands in-place into a floating profile card
- **Close:** click elsewhere on canvas, press Escape, or click close button
- All transitions under 300ms, easing: `cubic-bezier(0.25, 0.1, 0.25, 1)`

### Profile Card (expanded)

When a Joan is clicked, her name expands into a floating card with:

```
┌─────────────────────────────────────┐
│  Joan                    ┌───────┐  │
│  of Arc                  │ ░░░░░ │  │
│                          │ ░IMG░ │  │
│  c. 1412–1431            │ ░░░░░ │  │
│                          └───────┘  │
│  ──────────────────────────────────  │
│                                     │
│  French peasant girl who, claiming  │
│  divine visions, led French armies  │
│  to key victories during the        │
│  Hundred Years' War...              │
│                                     │
│  MILITARY / RELIGION    WIKIPEDIA → │
└─────────────────────────────────────┘
```

- Joan's name large (56–72px) in Playfair Display, top-left
- Desaturated/B&W Wikipedia image in the top-right margin (~120px wide)
- Life dates in JetBrains Mono, muted grey, beneath the name
- 1px rule separator
- 2–4 paragraph biography in DM Sans (16px, line-height 1.6)
- Bottom row: category tags in mono small caps (left), Wikipedia link in mono (right)
- Card has thin 1px border (`#D4D0CA`), no shadow, cream background

### Navigation

- **Top bar:** "Famous Joans" wordmark (Playfair Display, left), category filter toggles in JetBrains Mono small caps (right)
- **Category filters:** clicking a category zooms/pans to that cluster, dims others to 30% opacity
- **"All" button** resets to full view
- **Bottom ticker:** slow-scrolling marquee of all Joan names in JetBrains Mono, separated by slashes, `#6B6B6B` on cream

### Mobile

- Names scale down but remain legible (minimum 14px for smallest tier)
- Pan via touch-drag, zoom via pinch
- Profile cards become near-full-screen overlays
- Navigation collapses: wordmark + hamburger menu for category filters
- Ticker continues at bottom

---

## 3. Typography

| Element | Typeface | Size | Weight | Tracking | Case |
|---------|----------|------|--------|----------|------|
| Site wordmark | Playfair Display | 48–72px | Regular | –0.03em | Title case |
| Joan name (canvas, major) | Playfair Display | ~36px | Regular | –0.02em | Title case |
| Joan name (canvas, notable) | Playfair Display | ~24px | Regular | –0.02em | Title case |
| Joan name (canvas, other) | Playfair Display | ~18px | Regular | –0.01em | Title case |
| Joan name (card) | Playfair Display | 56–72px | Regular | –0.02em | Title case |
| Category label (canvas) | JetBrains Mono | 11–13px | Regular | +0.10em | ALL CAPS |
| Body copy (card) | DM Sans | 16px | Regular | 0 | Sentence case |
| Dates / metadata | JetBrains Mono | 12–13px | Regular | +0.08em | As appropriate |
| Nav links | JetBrains Mono | 12px | Medium | +0.10em | ALL CAPS |
| Ticker | JetBrains Mono | 11px | Regular | +0.06em | Title case |

All fonts from Google Fonts. Self-hosted as WOFF2 for performance.

---

## 4. Colour Palette

| Role | Hex | Usage |
|------|-----|-------|
| Background | `#F5F2ED` | Canvas and card background |
| Text — Primary | `#1A1A1A` | Names, headlines, body copy |
| Text — Secondary | `#6B6B6B` | Metadata, dates, muted labels, ticker |
| Rule / Divider | `#D4D0CA` | Card borders, horizontal rules |
| Accent | `#1A5C5E` | Hover states, active filters, links |
| Dimmed | 30% opacity of text | Names outside active filter |

Rules: one accent colour only, no gradients, no shadows, no patterns.

---

## 5. Wikipedia Integration

### Data

Each Joan's markdown frontmatter includes a `wikipedia` field with the article slug:

```yaml
---
name: Joan of Arc
wikipedia: Joan_of_Arc
dates: "c. 1412–1431"
category: rulers-warriors
tags: ["Military", "Religion", "France"]
significance: major
---
```

### Image Fetching

A build-time script hits the Wikimedia REST API for each Joan:

```
GET https://en.wikipedia.org/api/rest_v1/page/summary/{slug}
```

This returns a `thumbnail.source` URL. The script downloads and caches images locally (as optimized WebP/JPEG) so the site isn't dependent on Wikipedia at runtime.

### Image Display

- Images appear only in expanded profile cards, top-right corner
- CSS filter: `grayscale(100%) contrast(1.05)` with ~85% opacity
- Sized to ~120px width, aspect ratio preserved
- Lazy-loaded when card opens
- If no Wikipedia image exists, the card simply omits the image area — no placeholder

### Wikipedia Link

- Appears at bottom-right of profile card: "WIKIPEDIA →" in JetBrains Mono small caps
- Links to `https://en.wikipedia.org/wiki/{slug}`
- Teal on hover, `#1A1A1A` default with no underline (underline slides in on hover)

---

## 6. Content Structure

### Categories & Joans

- **Rulers, Warriors & Political Figures** (6 Joans)
- **Literature & Writing** (4)
- **Film, Television & Theater** (11)
- **Music** (6)
- **Science & Medicine** (4)
- **Art** (4)
- **Sports** (2)
- **Activism & Social Change** (3)
- **Miscellaneous** (4)
- **Fictional Joans** (5) — rendered in italic

Total: 49 Joans

### Content per Joan

- Name, life dates, category, tags, significance tier
- 2–4 paragraph biography (concise, encyclopaedic, active voice)
- Wikipedia slug for image + link
- Optional: related Joans (cross-references)

### Formatting Conventions

- Life dates: en-dash ("1934–2021")
- Living: "b. 1941"
- Uncertain: "c. 1412–1431"
- Categories in tags: slash-separated ("Film / Television / Theater")

---

## 7. Tech Stack

- **Framework:** Astro (static site generation)
- **Content:** Markdown files in `src/content/joans/`, one per Joan
- **Styling:** Vanilla CSS with custom properties
- **Canvas interaction:** HTML elements with CSS transforms for pan/zoom (no Canvas API or WebGL)
- **Fonts:** Google Fonts (Playfair Display, DM Sans, JetBrains Mono), self-hosted WOFF2
- **Images:** Pre-fetched from Wikipedia at build time, stored in `public/images/`
- **Hosting:** Static output, deployable to Vercel/Netlify/Cloudflare Pages

### Performance Targets

- First Contentful Paint: < 1.2s
- Total page weight: < 500KB (excluding images)
- Images lazy-loaded on card expansion
- No JS required for initial render (progressive enhancement)

### Accessibility

- Minimum contrast ratio: 4.5:1 body, 3:1 large text
- All interactive elements keyboard-accessible (Tab through names, Enter to expand)
- `prefers-reduced-motion`: disable all transitions and ticker animation
- Semantic HTML with ARIA labels for the interactive canvas
- Screen reader: linearised list of Joans as fallback

---

## 8. Aesthetic Rules

1. Typography does the work. The names ARE the visual design.
2. One accent colour per view, maximum.
3. Fine 1px rules, not boxes. Never cards with shadows.
4. Monospace for metadata — signals "data" distinctly from prose.
5. Generous whitespace. Let clusters breathe.
6. Slashes and dashes as graphic elements: "/" and "—"
7. No decoration for its own sake.
8. Images are desaturated and subordinate to text.
9. Overall impression: calm, intelligent, authoritative, beautiful.
