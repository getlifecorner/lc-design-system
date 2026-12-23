#!/usr/bin/env node
/**
 * The migration without the Angular CLI:
 *   node node_modules/@lifecorner/angular-ui-kit/schematics/v4/cli.js [folder] [--dry-run]
 */
const fs = require('node:fs');
const { join, relative } = require('node:path');
const { migrate, REPORT } = require('./migrate.js');

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry-run');
  const folder = args.find((arg) => !arg.startsWith('--'));
  const root = process.cwd();
  const { files, open, report } = await migrate({ root, folder, log: (line) => console.log(line) });
  for (const { path, text } of files) {
    if (dry) console.log(`would change ${relative(root, path)}`);
    else fs.writeFileSync(path, text);
  }
  if (report && !dry) fs.writeFileSync(join(root, REPORT), report);
  console.log(`${files.length} files ${dry ? 'would change' : 'changed'}, ${open} points need a decision${report && !dry ? `: ${REPORT}` : ''}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
