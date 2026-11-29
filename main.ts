import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const sourceGame = join(root, 'game');
const sourceShots = join(root, 'screenshots');
if (!existsSync(sourceGame)) throw new Error('main.ts: expected game/ next to the entrypoint');
mkdirSync(destination, { recursive: true });
cpSync(sourceGame, join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(sourceShots)) cpSync(sourceShots, join(destination, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
} catch (cause) {
  if (!(cause instanceof DossierError)) throw cause;
  console.error(explainRefusal(destination, caps, cause));
  process.exitCode = 1;
}

function explainRefusal(out: string, limits: DossierCaps, first: Error): string {
  const issues: string[] = [];
  const number = (value: number) => value.toLocaleString('en-US');
  const canReadDirectory = (path: string) => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const entries = (path: string, name: string) => {
    try { return readdirSync(path, { withFileTypes: true }); }
    catch { issues.push(`dossier: ${name} cannot be listed`); return []; }
  };

  const tree = join(out, 'game');
  if (!canReadDirectory(tree)) {
    issues.push('dossier: game/ must be a readable directory of static files');
  } else {
    const files: Array<{ path: string; bytes: number }> = [];
    const dirs: string[] = [];
    const children = new Map<string, number>();
    const excessivePaths: string[] = [];
    const pending = [''];
    let count = 0;
    while (pending.length) {
      const parent = pending.pop()!;
      for (const entry of entries(parent ? join(tree, parent) : tree, parent ? `game/${parent}/` : 'game/')) {
        const relative = parent ? `${parent}/${entry.name}` : entry.name;
        if (Buffer.byteLength(relative) > (limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) excessivePaths.push(relative);
        count++;
        const info = lstatSync(join(tree, relative));
        if (info.isDirectory()) { dirs.push(relative); pending.push(relative); }
        else if (info.isFile()) files.push({ path: relative, bytes: info.size });
        else issues.push(`dossier: game/${relative} is not a regular file or directory`);
        if (parent) {
          const top = relative.split('/')[0]!;
          children.set(top, (children.get(top) ?? 0) + 1);
        }
      }
    }
    for (const path of excessivePaths.slice(0, 5)) issues.push(`dossier cap: game/${path} exceeds ${limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES} path bytes`);
    if (excessivePaths.length > 5) issues.push(`dossier cap: ${excessivePaths.length - 5} additional paths exceed the limit`);
    if (count > (limits.game_max_files ?? Infinity)) {
      const busiest = [...children].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, n]) => `game/${name}/ (${number(n)})`);
      issues.push(`dossier cap: game/ has ${number(count)} entries; maximum ${number(limits.game_max_files!)}${busiest.length ? `; busiest: ${busiest.join(', ')}` : ''}`);
    }
    const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
    if (totalBytes > (limits.game_max_bytes ?? Infinity)) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map(file => `game/${file.path} (${number(file.bytes)} bytes)`);
      issues.push(`dossier cap: game/ totals ${number(totalBytes)} bytes; largest files: ${largest.join(', ')}`);
    }
    if (dirs.includes('index.html')) issues.push('dossier: game/index.html must be a file, not a directory');
    const page = files.find(file => file.path === 'index.html');
    if (!page) issues.push('dossier: game/index.html is missing');
    else if (page.bytes > INDEX_HTML_MAX_BYTES) issues.push(`dossier cap: game/index.html is ${page.bytes} bytes; maximum ${INDEX_HTML_MAX_BYTES}`);
  }

  const imageDir = join(out, 'screenshots');
  if (!canReadDirectory(imageDir)) issues.push('dossier: screenshots/ must be a directory');
  else {
    const images = entries(imageDir, 'screenshots/').filter(file => file.isFile() && !file.name.startsWith('.')).map(file => file.name).sort();
    if (!images.length) issues.push('dossier: screenshots/ needs at least one PNG or JPEG');
    if (images.length > Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)) {
      issues.push(`dossier cap: screenshots/ contains ${images.length} images; maximum ${limits.screenshots?.max ?? DOSSIER_MAX_IMAGES}`);
    }
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    for (const name of images) {
      const path = join(imageDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) issues.push(`dossier: screenshots/${name} has an invalid filename`);
      const bytes = lstatSync(path).size;
      const max = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
      if (bytes > max) issues.push(`dossier cap: screenshots/${name} is ${number(bytes)} bytes; maximum ${number(max)}`);
      const header = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try { readSync(fd, header, 0, header.length, 0); } finally { closeSync(fd); }
      if (!header.equals(png) && !(header[0] === 255 && header[1] === 216 && header[2] === 255)) {
        issues.push(`dossier: screenshots/${name} is not a recognized PNG or JPEG`);
      }
    }
  }
  if (!issues.length) return `main.ts: dossier.json was not created: ${first.message}`;
  return [
    `main.ts: dossier.json was not created (${issues.length} issue${issues.length === 1 ? '' : 's'}):`,
    ...issues.map(issue => `  ${issue}`),
    `First refusal: ${first.message}`,
  ].join('\n');
}
