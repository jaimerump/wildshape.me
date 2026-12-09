/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

/**
 * Script to apply hand-maintained updates to the class feature data files from
 * their matching *_updates_*.json overlays.
 *
 * The overlays hold data that isn't derivable from the feature itself: the
 * wildshapeUsability classification (whether a class trait/action is usable
 * while the druid is wildshaped). Each overlay entry is keyed by feature name
 * and its fields are merged onto the matching feature. Only features whose
 * value differs from the default ('always') need an overlay entry.
 *
 * Usage: node src/datasource/applyClassUpdates.js
 */

const fs = require('fs');
const path = require('path');

// Each pair: the class data file and its overlay, both relative to src/data.
const PAIRS = [
  ['class_traits_2014.json', 'class_traits_updates_2014.json'],
  ['class_traits_2024.json', 'class_traits_updates_2024.json'],
  ['class_actions_2014.json', 'class_actions_updates_2014.json'],
  ['class_actions_2024.json', 'class_actions_updates_2024.json'],
];

const DATA_DIR = path.join(__dirname, '../data');

try {
  for (const [dataFile, updatesFile] of PAIRS) {
    const dataPath = path.join(DATA_DIR, dataFile);
    const updatesPath = path.join(DATA_DIR, updatesFile);

    const updates = JSON.parse(fs.readFileSync(updatesPath, 'utf8'));
    const features = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    // Map of feature name -> fields to apply (everything but the key)
    const updateMap = new Map();
    for (const { name, ...fields } of updates) {
      updateMap.set(name, fields);
    }

    const featureNames = new Set(features.map((f) => f.name));
    for (const name of updateMap.keys()) {
      if (!featureNames.has(name)) {
        console.warn(
          `⚠ Warning: overlay "${updatesFile}" has no matching feature "${name}" in "${dataFile}"`
        );
      }
    }

    let updated = 0;
    const updatedFeatures = features.map((feature) => {
      const fields = updateMap.get(feature.name);
      if (fields === undefined) {
        return feature;
      }
      const updatedFeature = { ...feature, ...fields };
      if (JSON.stringify(updatedFeature) !== JSON.stringify(feature)) {
        updated++;
      }
      return updatedFeature;
    });

    fs.writeFileSync(
      dataPath,
      JSON.stringify(updatedFeatures, null, 2) + '\n',
      'utf8'
    );

    console.log(
      `✓ ${dataFile}: ${updated} feature(s) updated from ${updatesFile}`
    );
  }
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
