/** L'avion Dalili, de trois quarts : une image par sens de vol, pour que le nom se lise toujours à l'endroit. */
export const CRAFT = { droite: '/images/accueil/avion-droite.webp', gauche: '/images/accueil/avion-gauche.webp' };
/** Les deux textures de la Terre : jour, puis nuit, nuages et mers. Version légère sous 900 px. */
export const EARTH = (small: boolean) => ['jour', 'nuit'].map((name) => `/images/accueil/terre-${name}${small ? '-m' : ''}.webp`);
/** Dans l'image, le nez pointe déjà vers le bas. */
const LEAN = 0.56;

/**
 * Rotation à donner à l'image pour suivre un cap (0 = à plat, négatif = il monte, en radians).
 * La courbe s'adoucit vers les extrêmes au lieu de se bloquer : l'avion ne se cabre pas et ne donne jamais d'à-coup.
 */
export const pitch = (heading: number) => {
  const most = heading < 0 ? 0.35 : 0.75;
  return most * Math.tanh((heading * 0.8) / most) - LEAN;
};
