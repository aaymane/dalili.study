/** Drapeaux dessinés : les emojis drapeaux ne s'affichent pas sous Windows. */
const STAR = 'M0-1 .225-.309.951-.309.363.118.588.809 0 .382-.588.809-.363.118-.951-.309-.225-.309Z';

const FLAGS: Record<string, JSX.Element> = {
  maroc: <><path fill="#c1272d" d="M0 0h30v20H0z" /><path transform="translate(15 10.4) scale(5.4)" d="M0-1 .588.809-.951-.309H.951L-.588.809Z" fill="none" stroke="#006233" strokeWidth=".2" /></>,
  algerie: <><path fill="#fff" d="M15 0h15v20H15z" /><path fill="#006233" d="M0 0h15v20H0z" /><path fill="#d21034" d="M19.3 6.4a5.6 5.6 0 1 0 0 7.2 4.5 4.5 0 1 1 0-7.2Z" /><path fill="#d21034" transform="translate(17.6 10) rotate(-18) scale(2.3)" d={STAR} /></>,
  tunisie: <><path fill="#e70013" d="M0 0h30v20H0z" /><circle cx="15" cy="10" r="6" fill="#fff" /><path fill="#e70013" d="M17.6 7.1a4 4 0 1 0 0 5.8 3.2 3.2 0 1 1 0-5.8Z" /><path fill="#e70013" transform="translate(16.4 10) rotate(-18) scale(1.9)" d={STAR} /></>,
  senegal: <><path fill="#00853f" d="M0 0h10v20H0z" /><path fill="#fdef42" d="M10 0h10v20H10z" /><path fill="#e31b23" d="M20 0h10v20H20z" /><path fill="#00853f" transform="translate(15 10.2) scale(3.4)" d={STAR} /></>,
  cameroun: <><path fill="#007a5e" d="M0 0h10v20H0z" /><path fill="#ce1126" d="M10 0h10v20H10z" /><path fill="#fcd116" d="M20 0h10v20H20z" /><path fill="#fcd116" transform="translate(15 10.2) scale(3.2)" d={STAR} /></>,
  liban: <><path fill="#ee161f" d="M0 0h30v20H0z" /><path fill="#fff" d="M0 5h30v10H0z" /><path fill="#00a651" d="m15 5.3 2.3 2.3h-1.1l3 2.2h-1.5l3.3 2.7h-5.2v1.9h-1.6v-1.9H9l3.3-2.7h-1.5l3-2.2h-1.1Z" /></>,
  'cote-ivoire': <><path fill="#f77f00" d="M0 0h10v20H0z" /><path fill="#fff" d="M10 0h10v20H10z" /><path fill="#009e60" d="M20 0h10v20H20z" /></>,
};

export default function Flag({ country }: { country: string }) {
  return (
    <svg className="flag" viewBox="0 0 30 20" width="30" height="20" aria-hidden="true">
      {FLAGS[country] ?? <><path fill="#0b2a78" d="M0 0h30v20H0z" /><g fill="none" stroke="#a3c0ff" strokeWidth="1"><circle cx="15" cy="10" r="6.5" /><path d="M8.5 10h13M15 3.5c-4 4-4 9 0 13 4-4 4-9 0-13Z" /></g></>}
    </svg>
  );
}
