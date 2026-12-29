/** « /images/villes/lyon.webp » → « villes/lyon », le nom attendu par components/Photo. */
export const photoName = (path: string) => path.replace(/^\/images\//, '').replace(/\.webp$/, '');

/** `srcset` d'un calque de l'accueil : le premier fichier n'a pas de suffixe, les autres portent leur largeur. */
export const cloudSet = (name: string, first: number, ...others: number[]) =>
  [`/images/accueil/${name}.webp ${first}w`, ...others.map((width) => `/images/accueil/${name}-${width}.webp ${width}w`)].join(', ');
