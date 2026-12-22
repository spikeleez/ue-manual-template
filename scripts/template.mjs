/**
 * Switches between the example site and your own.
 *
 *   npm run template                    which mode is active
 *   npm run template:cleared            build your own site (src/), examples stay as reference
 *   npm run template:example            build the example site (examples/)
 *   npm run template:remove-examples    delete the examples for good, once you are done
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';

const file = new URL('../template.json', import.meta.url);
const examples = ['examples', 'public/examples'].map((path) => new URL(`../${path}/`, import.meta.url));
const hasExamples = existsSync(examples[0]);
const { mode } = JSON.parse(readFileSync(file, 'utf8'));
const [command = 'status', flag] = process.argv.slice(2);

const save = (next) => writeFileSync(file, `${JSON.stringify({ mode: next }, null, 2)}\n`);

if (command === 'status') {
  console.log(`Mode: ${mode}. Examples: ${hasExamples ? 'available in examples/' : 'removed'}.`);
} else if (command === 'cleared') {
  save('cleared');
  console.log('Mode: cleared. The site now shows only your pages from src/content/.');
  console.log('Next: fill in DOCS_PLAN.md, or ask your assistant to follow AGENTS.md, section 5.');
} else if (command === 'example') {
  if (!hasExamples) {
    console.error('The examples were removed from this copy. Nothing changed.');
    process.exit(1);
  }
  save('example');
  console.log('Mode: example. Your own pages in src/content/ are untouched, just not shown.');
} else if (command === 'remove-examples') {
  if (flag !== '--yes') {
    console.log('This deletes examples/ and public/examples/. Your pages are not touched.');
    console.log('To go ahead: npm run template:remove-examples -- --yes');
    process.exit(1);
  }
  save('cleared');
  for (const folder of examples) await rm(folder, { recursive: true, force: true });
  console.log('Examples removed. Mode: cleared.');
} else {
  console.error(`Unknown command "${command}". Use status, cleared, example or remove-examples.`);
  process.exit(1);
}
