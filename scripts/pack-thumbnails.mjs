// Prépare les petites versions des miniatures de guides (public/images/blog/mini/, 700 px), affichées sur /blog.
// À relancer après l'ajout ou le remplacement d'une miniature : node scripts/pack-thumbnails.mjs   (ffmpeg requis)
import { execFile } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { promisify } from 'node:util';
import path from 'node:path';

const run = promisify(execFile);
const from = path.join(process.cwd(), 'public/images/blog');
const to = path.join(from, 'mini');
mkdirSync(to, { recursive: true });
const queue = readdirSync(from).filter((file) => {
  const target = path.join(to, file);
  return file.endsWith('.webp') && !(existsSync(target) && statSync(target).mtimeMs > statSync(path.join(from, file)).mtimeMs);
});
const total = queue.length;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let file = queue.pop(); file; file = queue.pop()) {
    await run('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', path.join(from, file), '-vf', 'scale=700:394:force_original_aspect_ratio=increase:flags=lanczos,crop=700:394', '-c:v', 'libwebp', '-quality', '80', path.join(to, file)]);
  }
}));
console.log(`${total} miniature(s) préparée(s)`);
