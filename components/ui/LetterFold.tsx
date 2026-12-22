'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'

/**
 * List złożony na trzy: gdy wjeżdża w kadr, górna i dolna część odginają się na zagięciach i kartka leży płasko.
 * Formularz przez cały czas jest prawdziwy i na swoim miejscu — składają się tylko dwa arkusze papieru nad nim
 * (transform) z odbitką tej samej treści, a po rozłożeniu znikają bez śladu. Domyślnie (bez JS, przy reduced motion, po wejściu
 * wprost do kontaktu, po fokusie w polu) list jest po prostu rozłożony.
 */
type Phase = 'open' | 'folded' | 'unfolding' | 'reveal'
const FLIP = 760

export default function LetterFold({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const sheet = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('open')
  // skrzydło niesie wierną kopię kartki (nadruk zgina się razem z papierem), więc po rozłożeniu nic się nie dorysowuje
  const print = (el: HTMLSpanElement | null) => {
    const src = sheet.current?.firstElementChild
    if (!el || !src || el.firstChild) return
    const c = src.cloneNode(true) as HTMLElement
    c.querySelectorAll('[id],[for],[name]').forEach((n) => ['id', 'for', 'name'].forEach((a) => n.removeAttribute(a)))
    c.setAttribute('inert', '')
    // Safari (26.5): element z filtrem w obracanej kopii wycina dziurę w rogu kartki → odbitka bez filtrów
    // (jedyny to cień pieczęci w przycisku); prawdziwy formularz pod spodem ma go cały czas
    if (/^Apple/.test(navigator.vendor)) el.dataset.plain = ''
    el.appendChild(c)
  }

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // składamy tylko list, którego jeszcze nie widać
    if (el.getBoundingClientRect().top < window.innerHeight * 1.05) return
    // zgięcia w odstępach między wierszami listu, najbliżej jednej trzeciej (napis nigdy nie jest przecięty)
    const H = el.offsetHeight
    const top0 = el.getBoundingClientRect().top
    const rows = Array.from(el.querySelectorAll<HTMLElement>('p, label, input, textarea, button, span, a, h3'))
      .filter((n) => n.offsetHeight && n.offsetHeight < H * 0.6)
      .map((n) => {
        const r = n.getBoundingClientRect()
        // puste pole listu to same linie: liczy się tylko pierwszy wiersz (podpowiedź)
        return [r.top - top0 - 3, n.tagName === 'TEXTAREA' ? r.top - top0 + 34 : r.bottom - top0 + 3]
      })
    const cut = (want: number) => {
      for (let d = 0; d < H * 0.12; d += 2)
        for (const y of [want - d, want + d]) if (!rows.some(([a, b]) => y > a && y < b)) return y
      return want
    }
    el.style.setProperty('--cut-t', `${Math.round(cut(H / 3))}px`)
    el.style.setProperty('--cut-b', `${Math.round(H - cut((H * 2) / 3))}px`)
    setPhase('folded')
    const timers: number[] = []
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setPhase('unfolding')
        timers.push(window.setTimeout(() => setPhase('reveal'), FLIP + 110))
        timers.push(window.setTimeout(() => setPhase('open'), FLIP + 250))
      },
      // środkowa część (jedyna widoczna przed rozłożeniem) wchodzi w kadr
      { rootMargin: '0px 0px -34% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  const p = reduce ? 'open' : phase
  return (
    <div ref={ref} className="letter-fold relative" data-fold={p} onFocusCapture={() => setPhase('open')}>
      <div ref={sheet} className="letter-fold__sheet">{children}</div>
      {p !== 'open' &&
        // pełne nazwy klas (Tailwind usuwa z arkusza te składane w locie)
        ['letter-fold__flap letter-fold__flap--top', 'letter-fold__flap letter-fold__flap--bottom'].map((cls) => (
          <div key={cls} aria-hidden="true" className={cls}>
            <span ref={print} className="letter-fold__face letter-fold__face--front" />
            <span className="letter-fold__face letter-fold__face--back" />
          </div>
        ))}
    </div>
  )
}
