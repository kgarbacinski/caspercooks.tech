'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'

/**
 * List złożony na trzy: gdy wjeżdża w kadr, górna i dolna część odginają się na zagięciach i kartka leży płasko.
 * Formularz przez cały czas jest prawdziwy i na swoim miejscu — składają się tylko dwa arkusze papieru nad nim
 * (transform), a po rozłożeniu znikają, odsłaniając treść. Domyślnie (bez JS, przy reduced motion, po wejściu
 * wprost do kontaktu, po fokusie w polu) list jest po prostu rozłożony.
 */
type Phase = 'open' | 'folded' | 'unfolding' | 'reveal'
const FLIP = 760

export default function LetterFold({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('open')

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // składamy tylko list, którego jeszcze nie widać
    if (el.getBoundingClientRect().top < window.innerHeight * 1.05) return
    setPhase('folded')
    const timers: number[] = []
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setPhase('unfolding')
        timers.push(window.setTimeout(() => setPhase('reveal'), FLIP))
        timers.push(window.setTimeout(() => setPhase('open'), FLIP + 380))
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
      <div className="letter-fold__sheet">{children}</div>
      {p !== 'open' &&
        // pełne nazwy klas (Tailwind usuwa z arkusza te składane w locie)
        ['letter-fold__flap letter-fold__flap--top', 'letter-fold__flap letter-fold__flap--bottom'].map((cls) => (
          <div key={cls} aria-hidden="true" className={cls}>
            <span className="letter-fold__face letter-fold__face--front" />
            <span className="letter-fold__face letter-fold__face--back" />
          </div>
        ))}
    </div>
  )
}
