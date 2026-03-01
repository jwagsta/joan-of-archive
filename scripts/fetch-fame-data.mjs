// Fetch Wikipedia pageview data as a fame proxy for each Joan
import fs from 'fs';
import path from 'path';

const JOANS_DIR = path.resolve('src/data/joans');
const OUTPUT = path.resolve('src/data/fame.json');

const end = '20260201';
const start = '20250201';

async function getPageviews(slug) {
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/${encodeURIComponent(slug)}/monthly/${start}/${end}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'FamousJoansMicrosite/1.0 (educational project)' }
    });
    if (!res.ok) {
      console.error(`  HTTP ${res.status} for ${slug}`);
      return 0;
    }
    const data = await res.json();
    const total = (data.items || []).reduce((sum, item) => sum + (item.views || 0), 0);
    return total;
  } catch (err) {
    console.error(`  fetch error for ${slug}: ${err.message}`);
    return 0;
  }
}

async function main() {
  const files = fs.readdirSync(JOANS_DIR).filter(f => f.endsWith('.md'));
  const results = {};

  for (const file of files) {
    const id = file.replace('.md', '');
    const content = fs.readFileSync(path.join(JOANS_DIR, file), 'utf-8');
    const wikiMatch = content.match(/^wikipedia:\s*['"]?([^'"\n]+)['"]?\s*$/m);
    const slug = wikiMatch ? wikiMatch[1].trim() : null;

    if (slug) {
      const views = await getPageviews(slug);
      results[id] = views;
      console.log(`${id}: ${views.toLocaleString()} (${slug})`);
    } else {
      results[id] = 0;
      console.log(`${id}: no wikipedia slug`);
    }

    await new Promise(r => setTimeout(r, 300));
  }

  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2));
  console.log(`\nSaved to ${OUTPUT}`);

  const sorted = Object.entries(results).sort((a, b) => b[1] - a[1]);
  console.log('\n--- Fame ranking ---');
  sorted.forEach(([id, views], i) => {
    console.log(`${i + 1}. ${id}: ${views.toLocaleString()}`);
  });
}

main().catch(console.error);
