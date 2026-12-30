'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { CRAFT, EARTH, pitch } from '@/lib/craft';

/** Point de contact avec CrossingScene : elle transmet le défilement, sans rendu React. */
export interface GlobeHandle { scroll: (p: number) => void }
export interface Flight {
  key: string;
  /** Part du temps écoulé entre l'ouverture des dossiers et la date limite (0 à 1). */
  flown: number;
  /** false : dates non publiées. L'avion vole, mais la route n'est pas marquée comme parcourue. */
  dated: boolean;
}

type Vec = [number, number, number];
interface Camera { lon: number; lat: number; R: number; x: number; y: number }

const RAD = Math.PI / 180;
const PARIS = { name: 'Paris', lon: 2.35, lat: 48.86 };
/** La grande ville de départ de chaque pays, comme dans l'application. */
const CITIES: Record<string, typeof PARIS> = {
  maroc: { name: 'Casablanca', lon: -7.6, lat: 33.6 }, algerie: { name: 'Alger', lon: 3.06, lat: 36.75 },
  tunisie: { name: 'Tunis', lon: 10.18, lat: 36.8 }, senegal: { name: 'Dakar', lon: -17.45, lat: 14.7 },
  'cote-ivoire': { name: 'Abidjan', lon: -4, lat: 5.35 }, cameroun: { name: 'Douala', lon: 9.7, lat: 4.05 },
  liban: { name: 'Beyrouth', lon: 35.5, lat: 33.9 },
};
const STEPS = 48;

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
/** Version web du globe de l'application (images NASA, domaine public), recadrée sur les longitudes -100 à 100 et les latitudes 90 à -50. */
const FRAGMENT = `precision highp float;
uniform sampler2D day,maps;uniform vec2 center;uniform float R,lon,lat,H,dpr,fade;uniform vec3 sun;
vec3 world(vec3 v){float c=cos(lat),s=sin(lat);return vec3(v.x,v.y*c+v.z*s,-v.y*s+v.z*c);}
vec2 uvOf(vec3 v,float shift){vec3 w=world(v);float la=asin(clamp(w.y,-1.,1.)),lo=atan(w.x,w.z)+lon+shift;
return clamp(vec2(lo/3.4906585+.5,(1.5707963-la)/2.4434610),.002,.998);}
void main(){
vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y)/dpr,q=(p-center)/R;float r=length(q),px=1./(R*dpr);
if(r>1.7){gl_FragColor=vec4(0.);return;}
vec2 dir=q/max(r,.001);
float lit=smoothstep(-.35,.95,dot(vec3(dir.x,-dir.y,0.),sun)+.12*sun.z),o=max(r-1.,0.);
float halo=(exp(-o*34.)*.75+exp(-o*9.)*.3)*lit+exp(-o*30.)*.07;
vec3 col=mix(vec3(.1,.36,1.),vec3(.46,.74,1.),exp(-o*40.))*halo;float a=clamp(halo,0.,1.);
if(r<1.){
float z=sqrt(1.-r*r);vec3 v=vec3(q.x,-q.y,z);vec2 uv=uvOf(v,0.);
vec3 g=texture2D(day,uv).rgb,m=texture2D(maps,uv).rgb;
float cloud=texture2D(maps,uvOf(v,.01)).g*.8,shade=texture2D(maps,uvOf(normalize(v+sun*.012),.01)).g;
float n=dot(v,sun),light=smoothstep(-.1,.85,n);
vec3 s=pow(g,vec3(.8))*vec3(1.22,1.2,1.26);
s=mix(s,s*s*vec3(.75,.8,.72)+vec3(.004,.022,.07),smoothstep(.3,.7,m.b));s*=1.-.45*shade*light;
float h=max(dot(v,normalize(sun+vec3(0.,0.,1.))),0.);
float glint=(pow(h,220.)*.4+pow(h,34.)*.2)*m.b*(1.-.8*cloud);
vec3 b=s*light*.98+vec3(1.,.95,.86)*glint*smoothstep(0.,.3,n);
b=mix(b,vec3(.96,.98,1.)*(.1+light)*smoothstep(-.14,.2,n),cloud*.8*smoothstep(-.14,.12,n));
b+=vec3(.85,.34,.12)*exp(-(n-.03)*(n-.03)*90.)*.1*(.5+.5*cloud);
float night=1.-smoothstep(-.12,.1,n);
vec3 dark=vec3(.01,.022,.06)+g*vec3(.03,.05,.11)+vec3(.05,.08,.16)*cloud*.5;
b+=(dark+(vec3(1.,.72,.36)*m.r*1.5+vec3(1.,.92,.75)*m.r*m.r*.9)*(1.-.6*cloud))*night;
float f=1.-z,air=smoothstep(-.25,.6,n);
b=mix(b,vec3(.28,.58,1.),pow(f,2.2)*.62*air);
b+=vec3(.55,.8,1.)*pow(f,7.)*.75*air+vec3(.05,.12,.34)*pow(f,4.)*.6;
float e=smoothstep(1.,1.-1.8*px,r);col=mix(col,b,e);a=mix(a,1.,e);}
col=clamp(col,0.,1.);a=max(a,max(col.r,max(col.g,col.b)));gl_FragColor=vec4(col,a)*fade;}`;

const unit = ({ lon, lat }: { lon: number; lat: number }): Vec =>
  [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
/** Grand cercle entre deux villes, soulevé au milieu : la courbe d'un vol. */
function greatCircle(from: Vec, to: Vec): Vec[] {
  const angle = Math.acos(Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2]));
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const a = Math.sin((1 - t) * angle) / Math.sin(angle), b = Math.sin(t * angle) / Math.sin(angle);
    const lift = 1 + 0.3 * angle * Math.sin(Math.PI * t);
    return [0, 1, 2].map((k) => (from[k] * a + to[k] * b) * lift) as Vec;
  });
}
function project([px, py, pz]: Vec, cam: Camera) {
  const a = cam.lon * RAD, b = cam.lat * RAD;
  const x = px * Math.cos(a) - pz * Math.sin(a), depth = px * Math.sin(a) + pz * Math.cos(a);
  return { x: cam.x + x * cam.R, y: cam.y - (py * Math.cos(b) - depth * Math.sin(b)) * cam.R };
}
const ease = (t: number) => 1 - Math.pow(1 - t, 4);
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function program(gl: WebGLRenderingContext) {
  const id = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(id, shader);
  }
  gl.linkProgram(id);
  return gl.getProgramParameter(id, gl.LINK_STATUS) ? id : null;
}
async function texture(gl: WebGLRenderingContext, unitIndex: number, url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  gl.activeTexture(gl.TEXTURE0 + unitIndex);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
}

/**
 * La Terre de l'accueil : la route de ton pays à Paris, et l'avion posé là où en est le temps avant ta date limite.
 * Le cadrage suit la place libre de la page (élément `data-globe` visible). Ne dessine que si quelque chose change.
 */
export default function FlightGlobe({ flight, handle }: { flight: Flight; handle: MutableRefObject<GlobeHandle | null> }) {
  const earth = useRef<HTMLCanvasElement>(null);
  const route = useRef<HTMLCanvasElement>(null);
  const fly = useRef<((next: Flight) => void) | null>(null);
  const first = useRef(flight);

  useEffect(() => {
    const canvas = earth.current!, sheet = route.current!, stage = canvas.parentElement!;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    const pen = sheet.getContext('2d');
    const shader = gl && program(gl);
    if (!gl || !pen || !shader) { stage.dataset.off = 'true'; return; }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const font = getComputedStyle(stage).fontFamily;
    const load = (src: string) => { const image = new Image(); image.src = src; return image; };
    const craft = { droite: load(CRAFT.droite), gauche: load(CRAFT.gauche) };
    const span = () => (width < 600 ? 88 : 122);
    const at = (name: string) => gl.getUniformLocation(shader, name);
    const u = Object.fromEntries(['day', 'maps', 'center', 'R', 'lon', 'lat', 'H', 'dpr', 'fade', 'sun'].map((name) => [name, at(name)]));
    gl.useProgram(shader);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(shader, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(u.day, 0);
    gl.uniform1i(u.maps, 1);

    let width = 0, height = 0, dpr = 1, alive = true, ready = false, frame = 0, scroll = 0;
    let now = first.current, arc = greatCircle(unit(CITIES[now.key] ?? CITIES.maroc), unit(PARIS));
    // À l'arrivée, la Terre est là tout de suite et le vol est bref ; il prend son temps quand on change de pays.
    let pace = 1.9;
    let cam: Camera = { lon: 0, lat: 0, R: 1, x: 0, y: 0 }, start = cam, goal = cam, began = 0, fade = 0;

    /** Le plus grand globe dont la route entière, courbe comprise, tient dans la place libre. */
    const frameRoute = (key: string): Camera => {
      const slot = Array.from(document.querySelectorAll<HTMLElement>('[data-globe]')).find((el) => el.offsetHeight > 0);
      const box = slot?.getBoundingClientRect(), base = stage.getBoundingClientRect();
      const area = box ? { x: box.left - base.left, y: box.top - document.querySelector('.crossing-hero')!.getBoundingClientRect().top, w: box.width, h: box.height } : { x: 0, y: 90, w: width, h: height * 0.35 };
      const city = CITIES[key] ?? CITIES.maroc, points = greatCircle(unit(city), unit(PARIS));
      const lon = (city.lon + PARIS.lon) / 2, middle = (city.lat + PARIS.lat) / 2;
      let best: Camera = { lon, lat: middle, R: 200, x: area.x + area.w / 2, y: area.y + area.h };
      for (let R = Math.max(width * 1.1, 900); R > 150; R *= 0.96) {
        // L'horizon affleure le haut de la place libre : on voit qu'on est dans l'espace.
        const y = area.y + 14 + R;
        const lat = middle - Math.asin(Math.min(0.98, (y - area.y - area.h * 0.56) / R)) / RAD;
        best = { lon, lat, R, x: area.x + area.w / 2, y };
        const spots = points.map((point) => project(point, best));
        const xs = spots.map((s) => s.x), ys = spots.map((s) => s.y);
        if (Math.min(...ys) > area.y + 38 && Math.max(...ys) < area.y + area.h - 20 && Math.max(...xs) - Math.min(...xs) < area.w - 190) { best.x -= (Math.max(...xs) + Math.min(...xs)) / 2 - area.x - area.w / 2; break; }
      }
      return best;
    };

    const paint = (view: Camera, flown: number, shown: number, dive: number, lift: number) => {
      gl.uniform2f(u.center, view.x, view.y);
      gl.uniform1f(u.R, view.R);
      gl.uniform1f(u.lon, view.lon * RAD);
      gl.uniform1f(u.lat, view.lat * RAD);
      gl.uniform1f(u.fade, shown);
      gl.uniform3f(u.sun, 0.62, 0.42, 0.66);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, width, height);
      pen.globalAlpha = shown * (1 - dive);
      if (pen.globalAlpha <= 0) return;
      const spots = arc.map((point) => project(point, view));
      const k = Math.min(0.999, Math.max(0, flown)) * STEPS, i = Math.floor(k);
      const nose = { x: mix(spots[i].x, spots[i + 1].x, k - i), y: mix(spots[i].y, spots[i + 1].y, k - i) };
      const line = (points: { x: number; y: number }[]) => { pen.beginPath(); points.forEach((s, n) => (n ? pen.lineTo(s.x, s.y) : pen.moveTo(s.x, s.y))); pen.stroke(); };
      pen.lineCap = pen.lineJoin = 'round';
      pen.strokeStyle = 'rgba(255,255,255,0.75)'; pen.lineWidth = 2; pen.setLineDash([1, 7]); line(spots); pen.setLineDash([]);
      if (now.dated) {
        const past = [...spots.slice(0, i + 1), nose];
        pen.strokeStyle = 'rgba(255,196,77,0.28)'; pen.lineWidth = 9; line(past);
        pen.strokeStyle = '#ffc44d'; pen.lineWidth = 3; line(past);
      }

      const ends = [{ ...spots[0], name: (CITIES[now.key] ?? CITIES.maroc).name }, { ...spots[STEPS], name: PARIS.name }];
      pen.font = `700 ${width < 600 ? 14 : 16}px ${font}`;
      pen.textBaseline = 'middle';
      pen.shadowColor = 'rgba(2,8,28,0.9)';
      // Le nom se pose du côté opposé à l'autre ville : il ne couvre jamais la route.
      ends.forEach((end, n) => {
        const left = end.x < ends[1 - n].x || (Math.abs(end.x - ends[1 - n].x) < 12 && n === 0);
        pen.fillStyle = 'rgba(255,255,255,0.3)'; pen.beginPath(); pen.arc(end.x, end.y, 8, 0, 7); pen.fill();
        pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(end.x, end.y, 4, 0, 7); pen.fill();
        pen.shadowBlur = 8;
        // L'avion presque arrivé prend la place du nom : le nom s'écarte.
        const gap = Math.hypot(nose.x - end.x, nose.y - end.y) < span() * 0.6 ? span() * 0.56 : 16;
        pen.textAlign = left ? 'right' : 'left';
        pen.fillText(end.name, end.x + (left ? -gap : gap), end.y);
        pen.shadowBlur = 0;
      });

      // Le sens vient de la route entière : l'avion ne se retourne jamais en vol.
      const west = spots[STEPS].x < spots[0].x, image = west ? craft.gauche : craft.droite;
      if (!image.naturalWidth) return;
      // Le cap se lit sur un bout de route, pas sur un seul segment : il tourne sans marche.
      const on = (step: number) => { const c = Math.min(STEPS - 0.001, Math.max(0, step)), n = Math.floor(c); return { x: mix(spots[n].x, spots[n + 1].x, c - n), y: mix(spots[n].y, spots[n + 1].y, c - n) }; };
      const back = on(k - STEPS * 0.07), ahead = on(k + STEPS * 0.07);
      const turn = pitch(Math.atan2(ahead.y - back.y, Math.max(0.001, west ? back.x - ahead.x : ahead.x - back.x)));
      const w = span() * (0.55 + 0.45 * lift), h = w * image.naturalHeight / image.naturalWidth;
      pen.translate(nose.x, nose.y);
      pen.rotate(west ? -turn : turn);
      pen.imageSmoothingQuality = 'high';
      pen.globalAlpha *= Math.min(1, lift * 1.6);
      pen.shadowColor = 'rgba(2,8,28,0.6)'; pen.shadowBlur = 12 * dpr; pen.shadowOffsetY = 8 * dpr;
      pen.drawImage(image, -w / 2, -h / 2, w, h);
      pen.shadowBlur = 0; pen.shadowOffsetY = 0; pen.shadowColor = 'transparent';
    };

    const loop = (time: number) => {
      frame = 0;
      if (!alive || !ready) return;
      began ||= time;
      const age = still ? 9999 : (time - began) * pace;
      const turn = ease(Math.min(1, age / 1300));
      fade = Math.max(fade, still ? 1 : Math.min(1, age / 500));
      // Par le plus court chemin : la caméra tourne, l'avion redécolle et rejoint sa place.
      cam = { lon: mix(start.lon, goal.lon, turn), lat: mix(start.lat, goal.lat, turn), R: mix(start.R, goal.R, turn), x: mix(start.x, goal.x, turn), y: mix(start.y, goal.y, turn) };
      const flown = now.flown * smooth(Math.min(1, Math.max(0, age - 200) / 1500));
      // Au défilement, on plonge vers Paris jusqu'à ce que les nuages ferment la vue.
      const dive = smooth(Math.min(1, scroll / 0.36));
      const city = project(unit(PARIS), cam), R = cam.R * (1 + dive * 2.4), scale = R / cam.R;
      const target = { x: mix(city.x, width / 2, dive), y: mix(city.y, height * 0.46, dive) };
      const view = { ...cam, R, x: target.x - (city.x - cam.x) * scale, y: target.y - (city.y - cam.y) * scale };
      if (scroll < 0.4) paint(view, flown, fade, Math.min(1, dive * 2.2), smooth(Math.min(1, Math.max(0, age - 150) / 600)));
      if (age < 1750 && scroll < 0.4) wake();
    };
    const wake = () => { if (!frame && alive) frame = requestAnimationFrame(loop); };

    const measure = () => {
      width = stage.clientWidth; height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 900 ? 2 : 1.5);
      for (const el of [canvas, sheet]) { el.width = Math.round(width * dpr); el.height = Math.round(height * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.H, canvas.height);
      gl.uniform1f(u.dpr, dpr);
      start = goal = cam = frameRoute(now.key);
      wake();
    };
    fly.current = (next) => {
      const moved = next.key !== now.key;
      now = next;
      if (moved) {
        arc = greatCircle(unit(CITIES[next.key] ?? CITIES.maroc), unit(PARIS));
        start = cam; goal = frameRoute(next.key); began = 0; pace = 1;
      }
      wake();
    };
    handle.current = { scroll: (p) => { scroll = p; wake(); } };

    const [day, night] = EARTH(window.innerWidth < 900);
    Promise.all([texture(gl, 0, day), texture(gl, 1, night), craft.droite.decode().catch(() => {})])
      .then(() => { if (alive) { ready = true; measure(); craft.gauche.decode().then(wake, () => {}); } })
      .catch(() => {}); // Sans les images, le ciel étoilé suffit.
    let wide = window.innerWidth;
    // La barre du navigateur change la hauteur pendant le défilement : seul un vrai changement recadre.
    const onResize = () => { if (ready && (window.innerWidth !== wide || Math.abs(stage.clientHeight - height) > 1)) { wide = window.innerWidth; measure(); } };
    window.addEventListener('resize', onResize);
    const lost = (event: Event) => { event.preventDefault(); ready = false; stage.dataset.off = 'true'; };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', lost);
      handle.current = null;
      fly.current = null;
    };
  }, [handle]);

  const { key, flown, dated } = flight;
  useEffect(() => { first.current = { key, flown, dated }; fly.current?.({ key, flown, dated }); }, [key, flown, dated]);

  return (
    <div className="globe">
      <canvas ref={earth} />
      <canvas ref={route} />
    </div>
  );
}
