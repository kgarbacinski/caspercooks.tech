import { SCREENS } from './ambientLayout'
import { draw, getModel } from './codeScreen'
import type { ScreenCfg } from './codeScreen'

/**
 * Ekrany z kodem: jedno źródło napisów. W plikach pokoi szyby są czyste (bez namalowanego tekstu), a tekst zawsze
 * rysuje ten sam model: na canvasie w pokoju (CodeScreen) i na teksturze wejścia (PaperIntro). Dzięki temu
 * napis przed animacją, w jej trakcie i po niej jest dokładnie ten sam.
 */
export type ScreenId = keyof typeof SCREENS
/** gęstość 3× piksela grafiki: ostro także w zbliżeniu kamery (pokój ×1.9) */
export const DENSITY = 3

export const CFG: Record<keyof typeof SCREENS, ScreenCfg> = {
  // Dev cave, lewy monitor: edytor, ktoś szybko pisze
  dev0L: {
    mode: 'code',
    rows: 13,
    cols: 40,
    left: 0.095,
    top: 0.06,
    gutter: 'line',
    palette: ['rgb(150,235,182)', 'rgb(200,255,220)', 'rgb(90,150,114)', 'rgb(170,245,200)'],
    glow: 'rgba(120,255,170,0.75)',
    hl: 'rgba(120,255,170,0.22)',
    seed: 7,
    bar: 0.5,
  },
  // Dev cave, prawy monitor: terminal z logami builda (serie wpisów, zielony "OK")
  dev0R: {
    mode: 'log',
    rows: 13,
    cols: 40,
    left: 0.075,
    top: 0.07,
    gutter: 'line',
    palette: ['rgb(140,225,168)', 'rgb(185,250,205)', 'rgb(84,140,106)', 'rgb(225,255,232)'],
    glow: 'rgba(120,255,170,0.7)',
    hl: 'rgba(120,255,170,0.22)',
    seed: 21,
    bar: 0.48,
  },
  // devs-mentoring: ekran z live codingiem (biało-pomarańczowy jak w grafice)
  ceo1: {
    mode: 'code',
    rows: 12,
    cols: 42,
    left: 0.125,
    top: 0.075,
    gutter: 'nums',
    palette: ['rgb(246,236,224)', 'rgb(255,150,70)', 'rgb(222,168,124)', 'rgb(255,186,106)'],
    num: 'rgb(170,98,62)',
    glow: 'rgba(255,170,100,0.55)',
    hl: 'rgba(255,160,80,0.22)',
    seed: 3,
    bar: 0.46,
  },
}

/** Dorysowuje bieżący stan ekranów pokoju na jego grafice (W×H = rozmiar grafiki). false = pokój bez ekranów. */
export function printScreens(ctx: CanvasRenderingContext2D, world: string, room: number, W: number, H: number) {
  for (const id of Object.keys(SCREENS) as ScreenId[]) {
    const s = SCREENS[id]
    if (s.room !== `${world}-${room}`) continue
    const c = document.createElement('canvas')
    c.width = Math.round(s.px[0] * DENSITY)
    c.height = Math.round(s.px[1] * DENSITY)
    const g = c.getContext('2d')
    if (!g) continue
    draw(g, getModel(id, CFG[id]), c.width, c.height)
    ctx.save()
    ctx.imageSmoothingQuality = 'high'
    // ta sama macierz co transform canvasa w pokoju
    ctx.setTransform(s.m[0], s.m[1], s.m[2], s.m[3], (s.x / 100) * W, (s.y / 100) * H)
    ctx.drawImage(c, 0, 0, (s.w / 100) * W, (s.h / 100) * H)
    ctx.restore()
  }
}
export const hasScreens = (world: string, room: number) => Object.values(SCREENS).some((s) => s.room === `${world}-${room}`)
