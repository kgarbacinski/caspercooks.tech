'use client'

import { useEffect, useRef } from 'react'

/**
 * Atmospheric Workshop WebGL Shader (Hero background):
 * Renders 3 depth planes of drifting warm paper dust & reactive accent fireflies
 * plus a soft volumetric workshop glow cone behind the floating island.
 * Zero dependencies, 1 draw call, auto-pauses when offscreen or reduced-motion.
 */

const VS = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FS = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec3 uAccent;
uniform float uSurge;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float moteLayer(vec2 uv, float scale, float speed, float time, vec2 drift, float seed) {
  vec2 st = uv * scale + drift + vec2(sin(time * 0.17 + seed) * 0.25, -time * speed);
  vec2 id = floor(st);
  vec2 f = fract(st) - 0.5;
  float h = hash21(id + seed);
  if (h < 0.72) return 0.0;
  vec2 offset = vec2(hash21(id + seed + 11.7), hash21(id + seed + 37.3)) - 0.5;
  offset *= 0.62;
  offset.x += sin(time * (0.6 + h) + h * 6.2831) * 0.12;
  float d = length(f - offset);
  float r = mix(0.025, 0.09, fract(h * 19.3));
  float twinkle = 0.55 + 0.45 * sin(time * (1.2 + h * 2.1) + h * 40.0);
  return smoothstep(r, 0.0, d) * twinkle;
}

void main() {
  vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
  vec2 uv = (vUv - 0.5) * aspect;

  // Soft overhead workshop tungsten cone + island underglow
  vec2 islandCenter = vec2(0.24 * aspect.x, -0.02);
  float distIsland = length((uv - islandCenter) * vec2(0.85, 1.35));
  float warmCone = exp(-distIsland * distIsland * 3.1) * 0.14;

  // Subtle top tungsten lamp falloff
  vec2 lampPos = vec2(0.22 * aspect.x, 0.58) + uMouse * vec2(0.06, 0.03);
  float dLamp = length((uv - lampPos) * vec2(0.7, 1.1));
  float lampGlow = exp(-dLamp * dLamp * 2.8) * 0.11;

  // Reactive under-island cable glow (shifts with DEV/CEO accent & surges on seal click)
  vec2 cablePos = vec2(0.24 * aspect.x, -0.22);
  float dCable = length((uv - cablePos) * vec2(0.9, 1.8));
  float cableGlow = exp(-dCable * dCable * 4.5) * (0.09 + uSurge * 0.14);

  // Three parallax depth layers of warm paper dust & accent embers
  float m1 = moteLayer(uv, 5.5, 0.055, uTime, uMouse * 0.18, 1.3);
  float m2 = moteLayer(uv, 9.5, 0.085, uTime, uMouse * 0.34, 7.9);
  float m3 = moteLayer(uv, 15.0, 0.12, uTime, uMouse * 0.52, 23.1);

  vec3 warmColor = vec3(0.95, 0.72, 0.45);
  vec3 col = warmColor * (warmCone + lampGlow) + uAccent * cableGlow;

  // Warm dust near top/center, accent fireflies slightly stronger near island & lower edge
  float accentMix = smoothstep(0.35, -0.35, uv.y) * (0.45 + uSurge * 0.4);
  vec3 moteCol1 = mix(warmColor, uAccent, accentMix * 0.45);
  vec3 moteCol2 = mix(vec3(1.0, 0.87, 0.68), uAccent, accentMix * 0.75);

  col += moteCol1 * m1 * 0.34;
  col += moteCol2 * m2 * 0.28;
  col += uAccent * m3 * (0.16 + uSurge * 0.2);

  // Soft vignette so edges melt cleanly into #0b0806
  float vig = smoothstep(1.25, 0.2, length(vUv - 0.5) * 1.45);
  col *= vig;

  float alpha = clamp(max(col.r, max(col.g, col.b)) * 1.35, 0.0, 0.85);
  gl_FragColor = vec4(col, alpha);
}
`

type Props = {
  accentRgb: [number, number, number]
  surge: number
  paused: boolean
  reduce: boolean
}

export default function AtmosphereCanvas({ accentRgb, surge, paused, reduce }: Props) {
  const cvRef = useRef<HTMLCanvasElement>(null)
  const targetAccent = useRef<[number, number, number]>(accentRgb)
  targetAccent.current = accentRgb
  const surgeEnergy = useRef(0)
  const prevSurge = useRef(surge)
  if (surge !== prevSurge.current) {
    prevSurge.current = surge
    surgeEnergy.current = 1
  }
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    if (reduce) return
    // Desktop / fine pointer only to preserve mobile battery
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches) return
    const cv = cvRef.current
    if (!cv) return
    let gl: WebGLRenderingContext | null = null
    try {
      gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: false })
    } catch {
      gl = null
    }
    if (!gl || gl.isContextLost()) return
    const g = gl

    const compile = (type: number, src: string) => {
      const s = g.createShader(type)
      if (!s) return null
      g.shaderSource(s, src)
      g.compileShader(s)
      return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null
    }
    const vs = compile(g.VERTEX_SHADER, VS)
    const fs = compile(g.FRAGMENT_SHADER, FS)
    const prog = g.createProgram()
    if (!vs || !fs || !prog) return
    g.attachShader(prog, vs)
    g.attachShader(prog, fs)
    g.linkProgram(prog)
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) return
    g.useProgram(prog)

    const buf = g.createBuffer()
    g.bindBuffer(g.ARRAY_BUFFER, buf)
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW)
    const loc = g.getAttribLocation(prog, 'aPos')
    g.enableVertexAttribArray(loc)
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0)

    const uTime = g.getUniformLocation(prog, 'uTime')
    const uRes = g.getUniformLocation(prog, 'uRes')
    const uMouse = g.getUniformLocation(prog, 'uMouse')
    const uAccent = g.getUniformLocation(prog, 'uAccent')
    const uSurge = g.getUniformLocation(prog, 'uSurge')

    const resize = () => {
      // Soft atmospheric bokeh + volumetric glow: 0.5x resolution looks softer and uses ~6x less GPU
      const scale = 0.55
      const w = Math.max(1, Math.round(cv.clientWidth * scale))
      const h = Math.max(1, Math.round(cv.clientHeight * scale))
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
      }
      g.viewport(0, 0, w, h)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cv)

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const curAcc = [...targetAccent.current] as [number, number, number]
    let raf = 0
    let dead = false
    let t0 = performance.now()
    let elapsed = 0

    const tick = (now: number) => {
      if (dead) return
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, Math.max(0, (now - t0) / 1000))
      t0 = now
      if (pausedRef.current || g.isContextLost()) return

      elapsed += dt
      mouse.x += (mouse.tx - mouse.x) * 0.06
      mouse.y += (mouse.ty - mouse.y) * 0.06
      for (let i = 0; i < 3; i++) curAcc[i] += (targetAccent.current[i] - curAcc[i]) * 0.07
      surgeEnergy.current *= Math.pow(0.08, dt)
      if (surgeEnergy.current < 0.002) surgeEnergy.current = 0

      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      g.uniform1f(uTime, elapsed)
      g.uniform2f(uRes, cv.width, cv.height)
      g.uniform2f(uMouse, mouse.x, mouse.y)
      g.uniform3f(uAccent, curAcc[0] / 255, curAcc[1] / 255, curAcc[2] / 255)
      g.uniform1f(uSurge, surgeEnergy.current)
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      g.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [reduce])

  if (reduce) return null
  return <canvas ref={cvRef} aria-hidden="true" className="hidden md:block absolute inset-0 w-full h-full pointer-events-none" />
}
