// Deterministic positioning of Joan nodes into category clusters
// Canvas: 3000px wide x 2400px tall

interface Position {
  x: number;
  y: number;
}

interface CategoryZone {
  cx: number;
  cy: number;
  radius: number;
}

// Fixed cluster positions — arranged to fill the space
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

    // Major figures closer to center, others spread wider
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
    labels.set(id, { x: zone.cx - 60, y: zone.cy - zone.radius - 30 });
  }
  return labels;
}

export { CATEGORY_ZONES };
