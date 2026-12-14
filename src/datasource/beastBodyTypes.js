/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */

/**
 * Script to generate/update beast body types file from the beast data files
 *
 * Reads all beasts from src/data/beasts_2014.json and src/data/beasts_2024.json
 * and merges with existing src/data/beast_updates.json. bodyType/overrides are
 * edition-independent (keyed by beast name), so a single shared updates file
 * covers both editions. Preserves existing entries as-is and only adds new
 * beasts (from either edition) with "unassigned" body type.
 *
 * Usage: node src/datasource/beastBodyTypes.js
 */

const fs = require('fs');
const path = require('path');

// File paths
const BEASTS_PATHS = [
  path.join(__dirname, '../data/beasts_2014.json'),
  path.join(__dirname, '../data/beasts_2024.json'),
];
const OUTPUT_PATH = path.join(__dirname, '../data/beast_updates.json');

try {
  // Read all beast data files and build a deduped, order-preserving list of
  // beast names (2014 first, then any names only present in 2024).
  const beastNames = [];
  const seenNames = new Set();
  for (const beastsPath of BEASTS_PATHS) {
    console.log('Reading beasts from:', beastsPath);
    const beasts = JSON.parse(fs.readFileSync(beastsPath, 'utf8'));
    for (const beast of beasts) {
      if (!seenNames.has(beast.name)) {
        seenNames.add(beast.name);
        beastNames.push(beast.name);
      }
    }
  }

  console.log(`Found ${beastNames.length} unique beasts across editions`);

  // Try to read existing beast_updates.json file
  let existingBodyTypes = [];
  if (fs.existsSync(OUTPUT_PATH)) {
    console.log('Reading existing body types from:', OUTPUT_PATH);
    const existingData = fs.readFileSync(OUTPUT_PATH, 'utf8');
    existingBodyTypes = JSON.parse(existingData);
    console.log(`Found ${existingBodyTypes.length} existing body type entries`);
  } else {
    console.log('No existing body types file found, creating new one');
  }

  // Create a map of existing entries by beast name
  const existingMap = new Map();
  for (const entry of existingBodyTypes) {
    existingMap.set(entry.name, entry);
  }

  // Merge: keep existing entries whole so hand-maintained fields beyond
  // bodyType survive, and add new beasts with "unassigned"
  const beastBodyTypes = beastNames.map(
    (name) =>
      existingMap.get(name) || {
        name,
        bodyType: 'unassigned',
      }
  );

  // Count how many were preserved vs newly added
  const preserved = beastBodyTypes.filter((b) =>
    existingMap.has(b.name)
  ).length;
  const added = beastBodyTypes.length - preserved;

  // Write to output file with pretty printing
  console.log('Writing to:', OUTPUT_PATH);
  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(beastBodyTypes, null, 2),
    'utf8'
  );

  console.log(`✓ Successfully updated beast_updates.json:`);
  console.log(`  - ${preserved} existing entries preserved`);
  console.log(`  - ${added} new entries added with bodyType "unassigned"`);
  console.log(`  - ${beastBodyTypes.length} total entries`);
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
