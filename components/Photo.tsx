/**
 * Place du sujet dans la largeur de chaque photo : un recadrage étroit le garde visible.
 * Toutes ces photos sont sombres et ont une version verticale (`-tall`). L'accueil en a une aussi, de jour.
 */
const FOCUS: Record<string, string> = {
  'villes/paris': '58%', 'villes/lyon': '49%', 'villes/bordeaux': '50%', 'villes/caen': '41%', 'villes/lille': '52%',
  'villes/marseille': '84%', 'villes/montpellier': '64%', 'villes/toulouse': '84%', 'villes/nantes': '44%', 'villes/strasbourg': '57%',
  'villes/rennes': '58%', 'villes/nice': '64%', 'villes/grenoble': '74%', 'villes/dijon': '61%', 'villes/clermont-ferrand': '66%',
  'universites/sorbonne': '70%', 'universites/lyon1': '60%', 'universites/aix-marseille': '68%', 'universites/bordeaux': '57%',
  'universites/toulouse3': '50%', 'universites/lille': '50%', 'universites/montpellier': '62%', 'universites/nantes': '54%',
  'universites/strasbourg': '64%', 'universites/rennes1': '56%', 'universites/cote-azur': '66%', 'universites/grenoble-alpes': '58%',
  'universites/bourgogne': '64%', 'universites/clermont-auvergne': '60%',
};

interface Props {
  /** Chemin sous public/images/4k, sans extension : « villes/paris ». */
  name: string;
  sizes: string;
  /** Photo du premier écran : chargée en priorité. */
  first?: boolean;
  className?: string;
  /** Requête média qui sert la version verticale, pour un cadre plus haut que large. */
  tall?: string;
  tallSizes?: string;
  /** Sur téléphone tenu droit : version verticale AVIF de 1080 px, nette et légère. */
  phone?: boolean;
}

/**
 * Photo plein cadre en 4K. Les tailles sont préparées à l'avance (480, 960, 1920 et 3840 px) : le téléphone ne télécharge jamais la 4K,
 * et l'optimiseur d'images de Vercel n'est pas sollicité.
 */
export default function Photo({ name, sizes, first = false, tall, tallSizes = '100vw', phone = false, className, ...rest }: Props & React.ImgHTMLAttributes<HTMLImageElement>) {
  const base = `/images/4k/${name}`;
  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- tailles déjà préparées, voir ci-dessus
    <img
      src={`${base}-1920.webp`}
      srcSet={`${[480, 960, 1920].map((width) => `${base}-${width}.webp ${width}w`).join(', ')}, ${base}.webp 3840w`}
      sizes={sizes} alt="" width={3840} height={2160}
      loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'}
      data-night={name in FOCUS || undefined}
      data-high={name === 'villes/dijon' || undefined}
      style={name in FOCUS ? { '--x': FOCUS[name] } as React.CSSProperties : undefined}
      decoding="async" draggable={false} className={`photo${className ? ` ${className}` : ''}`} {...rest}
    />
  );
  if (!tall || !(name in FOCUS || name === 'accueil/paris')) return image;
  return (
    <picture>
      {phone && <source type="image/avif" media="(max-width: 600px) and (orientation: portrait)" srcSet={`${base}-tall-${name === 'accueil/paris' ? 1215 : 1080}.avif`} />}
      <source media={tall} srcSet={(name === 'accueil/paris' ? [720, 1080, 1215] : [720, 1080, 1440, 2160]).map((width) => `${base}-tall-${width}.webp ${width}w`).join(', ')} sizes={tallSizes} />
      {image}
    </picture>
  );
}
