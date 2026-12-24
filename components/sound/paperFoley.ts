/**
 * Procedural Paper & Workshop Foley Engine (Web Audio API — zero audio files).
 * Synthesizes tactile cardstock rustles, wax seal thumps, mechanical switch clicks,
 * wooden peg clinks, analog power surges, and thermal receipt printer ticks.
 * Never allocates an AudioContext until explicitly enabled by the user.
 */

let ctx: AudioContext | null = null
let noiseBuf: AudioBuffer | null = null
let enabled = false

function ensureCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  if (!noiseBuf && ctx) {
    const len = Math.floor(ctx.sampleRate * 0.6)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const out = buf.getChannelData(0)
    // Pink-ish noise for warm paper fiber texture
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + w * 0.0555179
      b1 = 0.99332 * b1 + w * 0.0750759
      b2 = 0.96900 * b2 + w * 0.1538520
      b3 = 0.86650 * b3 + w * 0.3104856
      b4 = 0.55000 * b4 + w * 0.5329522
      b5 = -0.7616 * b5 - w * 0.0168980
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045
      b6 = w * 0.115926
    }
    noiseBuf = buf
  }
  return ctx
}

export function setFoleyEnabled(v: boolean) {
  enabled = v
  if (v) {
    const c = ensureCtx()
    if (c) playRelayClick(1.1)
  }
}

export function isFoleyEnabled() {
  return enabled
}

/** Tactile cardstock fold / slide rustle */
export function playPaperRustle(intensity = 0.65, pitch = 1) {
  const c = ensureCtx()
  if (!c || !noiseBuf) return
  const t = c.currentTime
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  src.playbackRate.setValueAtTime(0.85 * pitch + Math.random() * 0.25, t)

  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(1150 * pitch, t)
  bp.frequency.exponentialRampToValueAtTime(1950 * pitch, t + 0.11)
  bp.Q.value = 1.4

  const g = c.createGain()
  const peak = Math.min(0.28, 0.18 * intensity)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + 0.025)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19)

  src.connect(bp).connect(g).connect(c.destination)
  src.start(t, Math.random() * 0.2, 0.22)
}

/** Warm mechanical toggle / postage stamp click */
export function playRelayClick(pitch = 1) {
  const c = ensureCtx()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(520 * pitch, t)
  osc.frequency.exponentialRampToValueAtTime(140 * pitch, t + 0.032)

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.11, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.038)

  osc.connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.042)
}

/** Deep wax seal thump + subtle crackle */
export function playWaxStamp() {
  const c = ensureCtx()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(135, t)
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.13)

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.24, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)

  osc.connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.18)

  playPaperRustle(0.5, 0.75)
}

/** Soft wooden/brass pegboard hook clink */
export function playPegClink(index = 0) {
  const c = ensureCtx()
  if (!c) return
  const t = c.currentTime
  const base = 780 + ((index * 73) % 340)
  const osc = c.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(base, t)
  osc.frequency.exponentialRampToValueAtTime(base * 0.65, t + 0.045)

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.055, t + 0.003)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)

  osc.connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.06)
}

/** Warm analog power surge for island cables & footer plug */
export function playPowerSurge() {
  const c = ensureCtx()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(110, t)
  osc.frequency.exponentialRampToValueAtTime(330, t + 0.22)
  osc.frequency.exponentialRampToValueAtTime(165, t + 0.45)

  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(420, t)
  lp.frequency.exponentialRampToValueAtTime(1400, t + 0.18)
  lp.frequency.exponentialRampToValueAtTime(280, t + 0.48)

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.085, t + 0.06)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48)

  osc.connect(lp).connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.5)
}

/** Crisp miniature receipt printer / teletype tick */
export function playPrinterTick() {
  const c = ensureCtx()
  if (!c) return
  const t = c.currentTime
  const osc = c.createOscillator()
  osc.type = 'square'
  osc.frequency.setValueAtTime(1350 + Math.random() * 280, t)

  const hp = c.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.value = 2100
  hp.Q.value = 2.2

  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.04, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.018)

  osc.connect(hp).connect(g).connect(c.destination)
  osc.start(t)
  osc.stop(t + 0.022)
}
