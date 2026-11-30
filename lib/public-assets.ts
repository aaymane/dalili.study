import fs from 'fs';
import path from 'path';

// Serveur uniquement (fs). Vérifie qu'une image référencée dans les données existe dans /public,
// pour ne jamais publier d'image cassée (vignette, og:image, JSON-LD). Ex. : la photo de Caen
// référencée dans lib/cities.ts n'existait pas (404 en production au 30/11/2026).
export function existingPublicAsset(src: string | undefined | null): string | null {
  if (!src || !src.startsWith('/')) return null;
  return fs.existsSync(path.join(process.cwd(), 'public', src)) ? src : null;
}
