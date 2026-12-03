import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const DOCS_DIR = 'documentation';
const REPLACEMENTS = [
  ['var darkModeState = useDark.matches;', 'var darkModeState = false;'],
  ["localStorage.getItem('compodoc_darkmode-state')", 'null'],
];

const htmlFiles = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return entry.name.endsWith('.html') ? [path] : [];
    }),
  );
  return nested.flat();
};

let changed = 0;
for (const file of await htmlFiles(DOCS_DIR)) {
  const content = await readFile(file, 'utf8');
  const updated = REPLACEMENTS.reduce((html, [from, to]) => html.replaceAll(from, to), content);
  if (updated !== content) {
    await writeFile(file, updated);
    changed += 1;
  }
}

if (changed === 0) {
  console.error('No Compodoc page had the dark mode script. Check the Compodoc version.');
  process.exit(1);
}

console.log(`Light mode forced in ${changed} pages`);
