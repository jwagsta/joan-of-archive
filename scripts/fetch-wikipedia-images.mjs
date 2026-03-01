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
const DELAY_MS = 2000; // polite rate limiting

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const files = (await readdir(CONTENT_DIR)).filter(f => f.endsWith('.md'));
  console.log(`Found ${files.length} Joan files`);

  let fetched = 0;
  let skipped = 0;
  let noImage = 0;
  let errors = 0;

  for (const file of files) {
    const content = await readFile(join(CONTENT_DIR, file), 'utf-8');
    const match = content.match(/^wikipedia:\s*"?([^"\n]+)"?/m);
    if (!match) {
      console.log(`  SKIP ${file} — no wikipedia slug`);
      skipped++;
      continue;
    }

    const slug = match[1].trim();
    const imageName = file.replace('.md', '.jpg');
    const outputPath = join(OUTPUT_DIR, imageName);

    if (existsSync(outputPath)) {
      console.log(`  CACHED ${file}`);
      skipped++;
      continue;
    }

    try {
      const resp = await fetch(`${API_BASE}/${encodeURIComponent(slug)}`, {
        headers: {
          'User-Agent': 'FamousJoansMicrosite/1.0 (https://github.com/example; contact@example.com)',
        },
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      const imageUrl = data.thumbnail?.source || data.originalimage?.source;
      if (!imageUrl) {
        console.log(`  NO IMAGE ${file} (${slug})`);
        noImage++;
        continue;
      }

      // Fetch the actual image
      const imgResp = await fetch(imageUrl);
      if (!imgResp.ok) throw new Error(`Image HTTP ${imgResp.status}`);
      const buffer = Buffer.from(await imgResp.arrayBuffer());
      await writeFile(outputPath, buffer);
      console.log(`  OK ${file} → ${imageName} (${Math.round(buffer.length / 1024)}KB)`);
      fetched++;
    } catch (err) {
      console.error(`  ERROR ${file}: ${err.message}`);
      errors++;
    }

    await new Promise(r => setTimeout(r, DELAY_MS));
  }

  console.log(`\nDone. Fetched: ${fetched}, Skipped/Cached: ${skipped}, No image: ${noImage}, Errors: ${errors}`);
}

main();
