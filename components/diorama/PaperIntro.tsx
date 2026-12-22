'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { ROOM_BOX } from './layout'
import { lampGlsl } from './paperLight'
import { loadTexture, texSize } from './texture'
import type { TexSource } from './texture'
import { MQ } from '@/hooks/media'
import { hasScreens, printScreens } from './screens'

/**
 * Wejście strony: na wyspie leży pięć zamkniętych papierowych pudełek. Pudełka wstają, rozchylają boczne
 * ściany i odrzucają szczyt dachu (każda ścianka to osobny arkusz na zawiasie, z odwrotem z kraftu),
 * a nad makietą przelatuje na kablu papierowa lampa: jej światło idzie przez pokoje i rzuca ruchome cienie
 * mebli (z map głębi). Za lampą pokoje zapalają się kolejno własnym światłem.
 *
 * Jeden canvas WebGL na czas wejścia (~2,6 s). Ostatnia klatka = dokładnie te same obrazy co warstwy DOM
 * pokoi, więc podmiana jest niewidoczna, a potem canvas i kontekst GL znikają (zero kosztu w spoczynku).
 * Brak WebGL / błąd → onFail i dotychczasowe wejście na samym CSS.
 */

// zawiasy pokoi w uv pokoju: lewa i prawa ściana, linia szczytu
type Crease = { l: number; r: number; g: number }
const CREASE_CEO: Crease[] = [
  { l: 0.25, r: 0.86, g: 0.26 },
  { l: 0.175, r: 0.92, g: 0.25 },
  { l: 0.085, r: 0.92, g: 0.24 },
  { l: 0.085, r: 0.82, g: 0.2 },
  { l: 0.135, r: 0.74, g: 0.21 },
]
const CREASE_DEV: Crease[] = [
  { l: 0.25, r: 0.86, g: 0.27 },
  { l: 0.17, r: 0.92, g: 0.25 },
  { l: 0.05, r: 0.89, g: 0.24 },
  { l: 0.055, r: 0.8, g: 0.2 },
  { l: 0.13, r: 0.73, g: 0.25 },
]
// canvas w % kadru wyspy (zapas na ścianki wychylone do widza)
const VIEW = { l: -5, t: -20, w: 110, h: 92 }
const STAGGER = 105
const OPEN = 330 // początek rozchylania względem startu pokoju
const LAMP0 = 380 // lampa opuszczona nad lewy pokój i puszczona
const HALF = 1500 // jedno przejście nad wyspą
const LIT = [600, 880, 1110, 1350, 1660] // lampa jest nad pokojem i: jej światło w nim zostaje
const INTRO = { figure: 900, surge: 860, zoom: 1560, base: 1900, end: 2480 }

/** odbicie arkusza: 1 → 0 z lekkim przestrzeleniem i powrotem (t w ms od startu) */
const settle = (t: number, dur: number, over = 1) => {
  if (t <= 0) return 1
  const x = t / dur
  return Math.exp(-4.6 * x) * Math.cos(x * 5.4 * over)
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => {
  const x = clamp(v)
  return x * x * (3 - 2 * x)
}
/** własne światło pokoju przejmuje od lampy płynnie, zanim ta odpłynie (pokój nie szarzeje i nie zapala się drugi raz) */
const glowUp = (t: number) => smooth(t / 360)

const VS = `attribute vec3 aP;attribute vec2 aUv;attribute vec3 aN;attribute vec3 aW;attribute float aB;
varying vec2 q;varying vec3 vN,vW;varying float vB;
void main(){q=aUv;vN=aN;vW=aW;vB=aB;gl_Position=vec4(aP.xy*aP.z,0.,aP.z);}`
const FS = `precision highp float;
varying vec2 q;varying vec3 vN,vW;varying float vB;
uniform sampler2D uTex,uDep;uniform vec3 uL,uLw,uOpen;uniform float uAsp,uFlat,uOn,uGab;uniform vec4 uCr;uniform vec2 uPx;uniform vec3 uWall;
${lampGlsl(1, 1)}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  vec4 c=texture2D(uTex,q);
  if(c.a<.01)discard;
  vec3 to=uLw-vW;float r2=dot(to,to);
  float pan=abs(dot(normalize(vN),to/sqrt(r2)))/(1.+r2*7.);
  vec3 warm=vec3(1.,.84,.62);
  if(vB>.5){
    // odwrót arkusza: tektura w odcieniu ściany po drugiej stronie, włókna i delikatne prążki fali
    float fib=hash(floor(q*vec2(46.,420.)))*.09+hash(floor(q*vec2(300.,340.)))*.08;
    float flute=.5+.5*sin((uCr.w>.5?q.x:q.y)*uCr.z);
    vec3 k=mix(vec3(.66,.52,.385),uWall*1.2+.06,.32)*(.86+fib+.07*flute);
    // zgięcie: papier przy zawiasie łapie cień
    float hd=uCr.w>.5?abs(q.y-uGab)*uAsp:min(abs(q.x-uCr.x),abs(q.x-uCr.y));
    k*=1.-.5*exp(-hd*17.);
    // krawędź cięcia: jaśniejszy przekrój tektury wzdłuż obrysu
    float a=1.;
    for(int i=0;i<8;i++){float t=float(i)*.785398;vec2 p=q+vec2(cos(t),sin(t))*uPx*2.6;a=min(a,texture2D(uTex,p).a*step(0.,p.x)*step(p.x,1.)*step(0.,p.y));}
    float cut=1.-smoothstep(.15,.85,a);
    vec3 r=k*(.4+1.3*pan)*mix(vec3(1.),warm,.6);
    r=mix(r,vec3(.96,.80,.58)*(.42+1.1*pan),cut*.85);
    gl_FragColor=vec4(min(r,vec3(1.))*c.a,c.a);
    return;
  }
  float lit=pan*.9;
  if(uFlat>.01)lit=mix(lit,lampAt(uDep,q,uL,uAsp),uFlat);
  // cień rzucany przez jeszcze niedomknięte ścianki
  float sh=1.-uOpen.x*(1.-smoothstep(0.,.42,abs(q.y-uGab)))*.75;
  vec3 g=vec3(dot(c.rgb,vec3(.3,.59,.11)));
  vec3 night=mix(g,c.rgb,.72)*vec3(.17,.165,.19);
  vec3 col=night+c.rgb*warm*lit*sh*2.1;
  gl_FragColor=vec4(mix(min(col,vec3(c.a)),c.rgb,uOn),c.a);
}`

type Props = {
  /** warstwa wyspy, z której bierzemy już pobrane obrazy pokoi (pierwszy <img> w [data-room]) */
  box: RefObject<HTMLDivElement | null>
  world: 'dev' | 'ceo'
  /** close = ten sam ruch od tyłu (świat, który odchodzi, składa się w pudełka); lampa gra tylko przy open */
  mode?: 'open' | 'close'
  /** pokoje DOM są już pod spodem: canvas znika przenikaniem */
  fading?: boolean
  /** tempo (przełączenie DEV ⇄ CEO jest szybsze niż wejście strony) */
  rate?: number
  onStart: () => void
  onMark: (m: 'figure' | 'surge' | 'zoom' | 'base') => void
  onDone: () => void
  onFail: () => void
  /** użytkownik zaczął przewijać: kończymy od razu */
  abort: RefObject<boolean>
}

const load = (src: string, alpha: boolean): Promise<TexSource | null> => loadTexture(src, alpha).catch(() => null)

/** średni kolor ścian pokoju (policzony raz z grafik): tektura każdego pudełka ma odcień swoich ścian */
const WALL: Record<'dev' | 'ceo', [number, number, number][]> = {
  dev: [[0.7, 0.44, 0.28], [0.72, 0.56, 0.4], [0.71, 0.41, 0.29], [0.56, 0.29, 0.24], [0.44, 0.23, 0.14]],
  ceo: [[0.6, 0.42, 0.3], [0.55, 0.41, 0.31], [0.77, 0.62, 0.5], [0.68, 0.41, 0.23], [0.51, 0.33, 0.26]],
}

export default function PaperIntro({ box, world, mode = 'open', fading = false, rate = 1, onStart, onMark, onDone, onFail, abort }: Props) {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const lampRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLSpanElement>(null)
  const cordRef = useRef<HTMLSpanElement>(null)
  const cb = useRef({ onStart, onMark, onDone, onFail })
  cb.current = { onStart, onMark, onDone, onFail }

  useEffect(() => {
    const cv = cvRef.current
    const host = box.current
    if (!cv || !host) return
    const closing = mode === 'close'
    const CREASE = world === 'ceo' ? CREASE_CEO : CREASE_DEV
    let dead = false
    let raf = 0
    const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
    const lose = () => g?.getExtension('WEBGL_lose_context')?.loseContext()
    let ended = false
    const fail = () => {
      if (dead || ended) return
      ended = true
      cancelAnimationFrame(raf)
      cb.current.onFail()
    }
    const finish = () => {
      if (dead || ended) return
      ended = true
      cancelAnimationFrame(raf)
      cb.current.onDone()
    }
    if (!g) {
      fail()
      return
    }

    const narrow = window.innerWidth < 640
    const W = host.offsetWidth
    const H = host.offsetHeight
    const vw = (VIEW.w / 100) * W
    const vh = (VIEW.h / 100) * H
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.round(vw * dpr)
    cv.height = Math.round(vh * dpr)

    const sh = (type: number, s: string) => {
      const o = g.createShader(type)
      if (!o) return null
      g.shaderSource(o, s)
      g.compileShader(o)
      return o
    }
    const prog = g.createProgram()
    const v = sh(g.VERTEX_SHADER, VS)
    const f = sh(g.FRAGMENT_SHADER, FS)
    if (!prog || !v || !f) {
      fail()
      return
    }
    g.attachShader(prog, v)
    g.attachShader(prog, f)
    g.linkProgram(prog)
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
      fail()
      return
    }
    g.useProgram(prog)
    g.enable(g.BLEND)
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
    g.viewport(0, 0, cv.width, cv.height)
    const FL = 12
    const data = new Float32Array(4 * 6 * FL)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
    g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW)
    let off = 0
    for (const [name, n] of [['aP', 3], ['aUv', 2], ['aN', 3], ['aW', 3], ['aB', 1]] as const) {
      const loc = g.getAttribLocation(prog, name)
      g.enableVertexAttribArray(loc)
      g.vertexAttribPointer(loc, n, g.FLOAT, false, FL * 4, off * 4)
      off += n
    }
    const U = (n: string) => g.getUniformLocation(prog, n)
    const u = { L: U('uL'), Lw: U('uLw'), asp: U('uAsp'), flat: U('uFlat'), on: U('uOn'), open: U('uOpen'), gab: U('uGab'), cr: U('uCr'), px: U('uPx'), wall: U('uWall') }
    g.uniform1i(U('uTex'), 0)
    g.uniform1i(U('uDep'), 1)

    const tex = (im: TexSource | HTMLCanvasElement | null, premul: boolean) => {
      const t = g.createTexture()
      g.bindTexture(g.TEXTURE_2D, t)
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul)
      if (im) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im)
      else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([90, 90, 90, 255]))
      for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.LINEAR)
      for (const p of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE)
      return t
    }

    // ekrany z kodem: ten sam napis, który za chwilę pokaże canvas w pokoju
    const withScreens = (im: TexSource, i: number) => {
      if (!hasScreens(world, i)) return im
      const c = document.createElement('canvas')
      ;[c.width, c.height] = texSize(im)
      const x = c.getContext('2d')
      if (!x) return im
      x.drawImage(im, 0, 0)
      printScreens(x, world, i, c.width, c.height)
      return c
    }

    const P = W * 0.95 // odległość oka
    const rooms = ROOM_BOX[world].map((b) => ({ x: (b.l / 100) * W, y: (b.t / 100) * H, w: (b.w / 100) * W, h: (b.h / 100) * H }))
    const ndcX = (px: number) => ((px - (VIEW.l / 100) * W) / vw) * 2 - 1
    const ndcY = (py: number) => 1 - ((py - (VIEW.t / 100) * H) / vh) * 2

    // geometria jednego pokoju: tył, dwie boczne ścianki, szczyt; zwraca liczbę wierzchołków
    const build = (i: number, rise: number, wing: number, gab: number) => {
      const r = rooms[i]
      const c = CREASE[i]
      const ox = r.x + r.w / 2
      const base = r.y + r.h
      const oy = base - r.h * 0.95 // oko nad podłogą: złożone arkusze widać z góry, a nie jako kreskę
      const cr = Math.cos(rise)
      const sr = Math.sin(rise)
      let k = 0
      const quad = (u0: number, v0: number, u1: number, v1: number, kind: 0 | 1 | 2 | 3) => {
        const pts = [
          [u0, v0],
          [u1, v0],
          [u0, v1],
          [u1, v1],
        ].map(([uu, vv]) => {
          let X = (uu - 0.5) * r.w
          let Y = (1 - vv) * r.h
          let Z = 0
          if (kind === 1) {
            const d = (c.l - uu) * r.w
            X = (c.l - 0.5) * r.w - d * Math.cos(wing)
            Z = d * Math.sin(wing)
          } else if (kind === 2) {
            const d = (uu - c.r) * r.w
            X = (c.r - 0.5) * r.w + d * Math.cos(wing)
            Z = d * Math.sin(wing)
          } else if (kind === 3) {
            const y0 = (1 - c.g) * r.h
            const d = Y - y0
            Y = y0 + d * Math.cos(gab)
            Z = d * Math.sin(gab)
          }
          const Y2 = Y * cr + Z * sr
          const Z2 = -Y * sr + Z * cr
          const w = (P - Z2) / P
          return { sx: ox + X / w, sy: oy + (base - Y2 - oy) / w, w, uu, vv, wx: (ox + X) / W, wy: (base - Y2) / W, wz: Z2 / W }
        })
        let n = [0, 0, 1]
        if (kind === 1) n = [Math.sin(wing), 0, Math.cos(wing)]
        if (kind === 2) n = [-Math.sin(wing), 0, Math.cos(wing)]
        if (kind === 3) n = [0, -Math.sin(gab), Math.cos(gab)]
        n = [n[0], -(n[1] * cr + n[2] * sr), -n[1] * sr + n[2] * cr] // y w dół, jak ekran
        const [a, b, d] = pts
        const back = (b.sx - a.sx) * (d.sy - a.sy) - (b.sy - a.sy) * (d.sx - a.sx) < 0 ? 1 : 0
        for (const j of [0, 1, 2, 2, 1, 3]) {
          const p = pts[j]
          data.set([ndcX(p.sx), ndcY(p.sy), p.w, p.uu, p.vv, n[0], n[1], n[2], p.wx, p.wy, p.wz, back], k)
          k += FL
        }
      }
      quad(c.l, c.g, c.r, 1, 0)
      quad(0, c.g, c.l, 1, 1)
      quad(c.r, c.g, 1, 1, 2)
      quad(0, 0, 1, c.g, 3)
      return k / FL
    }

    // wahadło lampy: zawieszone wysoko nad środkiem wyspy
    const LEN = 1.75 * H
    const PIV = -1.66 * H
    const AMP = Math.asin(Math.min(0.9, (0.43 * W) / LEN))
    const swing = (t: number) => {
      const s = Math.max(0, t - LAMP0) / HALF
      return -AMP * Math.cos(Math.PI * s) * Math.exp(-0.22 * s)
    }

    const within = (p: Promise<(TexSource | null)[]>, ms: number) =>
      Promise.race([p, new Promise<null[]>((r) => setTimeout(() => r(rooms.map(() => null)), ms))])
    // ten sam plik, który przeglądarka wybrała ze srcSet (z cache); osobny Image, bo <img> pokoju po pomiarze
    // szerokości potrafi w tej samej chwili przełączać wariant (complete = false)
    const colors = Array.from(host.querySelectorAll('[data-room]')).map((el, i) => load(el.querySelector('img')?.currentSrc || `/diorama/v2/room-${world}-${i}.webp`, true))
    Promise.all([within(Promise.all(colors), closing ? 350 : 2000), within(Promise.all(rooms.map((_, i) => load(`/diorama/v2/depth-${world}-${i}.webp`, false))), closing ? 250 : 1500)]).then(([imgs, deps]) => {
      if (dead || ended) return
      if (g.isContextLost()) return fail()
      if (imgs.length < 5 || imgs.some((im) => !im)) return fail()
      const tx: { c: WebGLTexture | null; d: WebGLTexture | null }[] = []
      const walls = WALL[world]
      // układ w jednej kolumnie (telefon pionowo i poziomo, tablet): lampa gaśnie w cieniu tuż pod przyciskami (nie wjeżdża za nagłówek)
      const cta = !window.matchMedia(MQ.lg).matches ? document.querySelector('[data-cta]') : null
      const marks = new Set<string>()
      let t = 0
      let last = 0
      const frame = (now: number) => {
        if (dead || ended) return
        if (g.isContextLost()) return finish()
        // krok ≤ 40 ms: po przyciętej klatce ruch nie przeskakuje
        t += last ? Math.min(40, now - last) * rate : 0
        last = now
        for (const m of ['figure', 'surge', 'zoom', 'base'] as const)
          if (!closing && t >= INTRO[m] && !marks.has(m)) {
            marks.add(m)
            cb.current.onMark(m)
          }
        if (!closing && (abort.current || t >= INTRO.end)) return finish()

        const th = swing(t)
        // opuszczana z góry na starcie, wciągana po przejściu
        const drop = Math.pow(1 - clamp(t / 420), 2)
        const lift = Math.pow(clamp((t - LAMP0 - HALF * 0.92) / 560), 2) + drop * 0.55
        const lx = closing ? 0.5 * W : 0.5 * W + Math.sin(th) * LEN
        const ly = closing ? -0.05 * H : PIV + Math.cos(th) * LEN
        if (lampRef.current) lampRef.current.style.transform = `translate3d(0,${(-lift * 0.95 * H).toFixed(1)}px,0) rotate(${((-th * 180) / Math.PI).toFixed(2)}deg)`
        if (!cta && lampRef.current) lampRef.current.style.opacity = '1'
        if (cta && lampRef.current) {
          const hr = host.getBoundingClientRect()
          const y = hr.top + ((ly - lift * 0.95 * H) * hr.height) / H
          const under = y - cta.getBoundingClientRect().bottom
          // telefon poziomo: makieta jest jeszcze pod krawędzią ekranu, więc sama lampa przy przyciskach nic nie znaczy
          const seen = hr.top + hr.height * 0.35 < window.innerHeight
          lampRef.current.style.opacity = seen ? clamp((under - 6) / 34).toFixed(3) : '0'
          // kabel (widoczne dolne 20% długości) skraca się, żeby nie przeciął przycisków
          if (cordRef.current) cordRef.current.style.transform = `scaleY(${clamp((under - 4) / ((0.2 * LEN * hr.height) / H)).toFixed(3)})`
          // szeroka poświata sięga wyżej niż klosz: gaśnie wcześniej
          if (glowRef.current && !narrow) glowRef.current.style.opacity = clamp((under - 30) / 90).toFixed(3)
        }
        // telefon: panorama przycina scenę u góry — poświata gaśnie, zanim dojdzie do krawędzi (bez prostej linii cięcia)
        if (glowRef.current && narrow) glowRef.current.style.opacity = clamp((ly - lift * 0.95 * H + 8 + 0.28 * H * (1 - clamp((t - 1500) / 450))) / (0.13 * H)).toFixed(3)
        g.clearColor(0, 0, 0, 0)
        g.clear(g.COLOR_BUFFER_BIT)
        for (let i = 0; i < 5; i++) {
          const tr = t - i * STAGGER
          const tc = t - i * 50
          const rise = closing ? 1.5 * Math.pow(clamp((tc - 440) / 330), 2) : 1.5 * settle(tr, 620)
          const wing = 2.95 * (closing ? smooth((tc - 150) / 370) : settle(tr - OPEN, 780, 0.8))
          const gab = 3.0 * (closing ? smooth((tc - 90) / 370) : settle(tr - OPEN - 90, 820, 0.8))
          const n = build(i, rise, wing, gab)
          g.bufferSubData(g.ARRAY_BUFFER, 0, data)
          g.activeTexture(g.TEXTURE0)
          g.bindTexture(g.TEXTURE_2D, tx[i].c)
          g.activeTexture(g.TEXTURE1)
          g.bindTexture(g.TEXTURE_2D, tx[i].d)
          const r = rooms[i]
          const open = clamp(Math.max(Math.abs(rise), Math.abs(wing), Math.abs(gab)) / 1.4)
          g.uniform3f(u.L, (lx - r.x) / r.w, (ly + 0.12 * H - r.y) / r.h, 0.86)
          g.uniform3f(u.Lw, lx / W, ly / W + 0.06, 0.2)
          g.uniform1f(u.asp, r.h / r.w)
          g.uniform1f(u.flat, 1 - open)
          g.uniform3f(u.open, clamp(Math.abs(gab) / 1.6), 0, 0)
          g.uniform1f(u.gab, CREASE[i].g)
          g.uniform3f(u.wall, walls[i][0], walls[i][1], walls[i][2])
          g.uniform2f(u.px, 1 / (r.w * dpr), 1 / (r.h * dpr))
          g.uniform1f(u.on, closing ? 1 - smooth((tc - 20) / 260) : glowUp(t - LIT[i]))
          // tył i boczne ścianki, potem szczyt (inna oś zgięcia i kierunek fali tektury)
          g.uniform4f(u.cr, CREASE[i].l, CREASE[i].r, 240, 0)
          g.drawArrays(g.TRIANGLES, 0, n - 6)
          g.uniform4f(u.cr, CREASE[i].l, CREASE[i].r, 170, 1)
          g.drawArrays(g.TRIANGLES, n - 6, 6)
        }
        if (!marks.has('start')) {
          marks.add('start')
          cb.current.onStart()
        }
        raf = requestAnimationFrame(frame)
      }
      // tekstury po jednym pokoju na klatkę: wszystkie naraz blokowały słabszy telefon na ok. 100 ms
      const upload = () => {
        if (dead || ended) return
        const i = tx.length
        try {
          tx.push({ c: tex(withScreens(imgs[i] as TexSource, i), true), d: tex(deps[i], false) })
        } catch {
          return fail()
        }
        raf = requestAnimationFrame(tx.length < rooms.length ? upload : frame)
      }
      upload()
    })
    // karta w tle od początku (rAF stoi) albo coś się zacięło: wyspa i tak ma być cała
    const guard = window.setTimeout(finish, 7000)
    return () => {
      dead = true
      clearTimeout(guard)
      cancelAnimationFrame(raf)
      lose()
    }
    // tylko przy montażu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <canvas
        ref={cvRef}
        aria-hidden="true"
        className="absolute pointer-events-none max-w-none"
        style={{ left: `${VIEW.l}%`, top: `${VIEW.t}%`, width: `${VIEW.w}%`, height: `${VIEW.h}%`, zIndex: 11, opacity: fading ? 0 : 1, transition: 'opacity .18s linear' }}
      />
      {/* papierowa lampa na kablu: obrót wokół zawieszenia wysoko nad wyspą */}
      {mode === 'open' && (
      <div
        ref={lampRef}
        aria-hidden="true"
        className="absolute left-1/2 w-0 pointer-events-none will-change-transform"
        style={{ top: '-166%', height: '175%', transformOrigin: '50% 0%', transform: 'rotate(40deg)', opacity: 0, zIndex: 22 }}
      >
        <span ref={cordRef} className="absolute left-[-1px] top-0 bottom-0 w-[2px] origin-bottom" style={{ background: 'linear-gradient(180deg, transparent 80%, #8d6a45 97%)' }} />
        <span
          ref={glowRef}
          className="absolute left-0 top-full w-[34vw] max-w-[340px] aspect-square -translate-x-1/2 -translate-y-[42%]"
          style={{ background: 'radial-gradient(circle, rgba(255,214,150,0.34), rgba(255,190,120,0.1) 38%, transparent 68%)' }}
        />
        <svg viewBox="0 0 100 74" className="absolute left-0 top-full w-[11vw] min-w-[84px] max-w-[92px] -translate-x-1/2 -translate-y-[12%]">
          <ellipse cx="50" cy="60" rx="17" ry="11" fill="#fff3d6" />
          <path d="M40 8 L50 4 L60 8 L62 14 L38 14Z" fill="#5a3e28" />
          <path d="M38 14 L22 32 L4 60 L27 64Z" fill="#8f4a2b" />
          <path d="M38 14 L62 14 L73 64 L27 64Z" fill="#c9744a" />
          <path d="M62 14 L78 32 L96 60 L73 64Z" fill="#a95a36" />
          <path d="M4 60 L27 64 L73 64 L96 60" fill="none" stroke="#ffd59a" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      </div>
      )}
    </>
  )
}
