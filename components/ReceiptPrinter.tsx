'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'
import { navigateTo } from '@/components/scrollNav'
import { playPaperRustle, playPrinterTick, playRelayClick } from '@/components/sound/paperFoley'

type PresetKey = 'hiring' | 'ai-agents' | 'mentoring' | 'brief'

interface ReceiptPreset {
  id: PresetKey
  label: string
  code: string
  contactType: 'developer' | 'founder' | 'general'
  lines: { left: string; right: string }[]
  summary: string
  prefill: string
  jumpHref: string
  jumpLabel: string
}

const PRESETS: ReceiptPreset[] = [
  {
    id: 'hiring',
    label: 'Senior AI / Full-Stack Eng',
    code: 'ORD-01 · ENG',
    contactType: 'developer',
    lines: [
      { left: 'EXPERIENCE', right: '10+ YEARS (SINCE 2015)' },
      { left: 'AI LAYER & AGENTS', right: 'OCTANT V2 · TEMPORAL' },
      { left: 'BACKEND & CLOUD', right: 'PYTHON · GO · AWS EKS' },
      { left: 'ENTERPRISE TRACK', right: 'RED BULL · NOKIA · DAC' },
      { left: 'WEB3 & SMART CONTRACTS', right: 'SOLIDITY · SUBGRAPHS' },
    ],
    summary: 'Systems built from scratch (5+), team leadership, production LLM & RAG pipelines with cost/latency discipline.',
    prefill: "Hi Kacper, we're looking for a Senior AI / Full-Stack Engineer and loved your Octant V2 & backend track record. Let's talk!",
    jumpHref: '#projects/octant',
    jumpLabel: 'Inspect Octant V2 dossier',
  },
  {
    id: 'ai-agents',
    label: 'AI Agents & Automation',
    code: 'ORD-02 · AI',
    contactType: 'founder',
    lines: [
      { left: 'PRODUCTION AGENTS', right: '1.5+ YRS IN PROD' },
      { left: 'DURABLE EXECUTION', right: 'TEMPORAL · RETRIES' },
      { left: 'STACK', right: 'LLM · RAG · MCP · N8N' },
      { left: 'WORKSHOPS & TRAINING', right: '200+ TRAINED' },
      { left: 'COST OPTIMIZATION', right: 'CACHING + ROUTING' },
    ],
    summary: 'End-to-end agentic workflows that survive real-world failures: checkpoints, budgets, evaluations and clean integrations.',
    prefill: "Hi Kacper, we'd like to discuss implementing production AI agents / workflow automation for our team.",
    jumpHref: '#stack/ai',
    jumpLabel: 'Open AI & Agents pegboard',
  },
  {
    id: 'mentoring',
    label: 'Mid/Senior Mentorship',
    code: 'ORD-03 · EDU',
    contactType: 'founder',
    lines: [
      { left: 'PLATFORM', right: 'DEVS-MENTORING.PL' },
      { left: 'MENTOR ROSTER', right: '15+ EXPERTS' },
      { left: 'DEVS HELPED', right: '300+ ENGINEERS' },
      { left: 'REPUTATION', right: '80+ FIVE-STAR REVIEWS' },
      { left: 'COMMUNITY', right: '@KACPER.SENIOR.DEV' },
    ],
    summary: 'Personalized 1:1 backend & AI engineering mentorship for Mid/Senior developers aiming for higher impact or better projects.',
    prefill: 'Hi Kacper, I want to level up as a developer and learn more about mentoring at devs-mentoring.pl.',
    jumpHref: '#brands/devs-mentoring',
    jumpLabel: 'Visit devs-mentoring storefront',
  },
  {
    id: 'brief',
    label: '30-Sec Executive Brief',
    code: 'ORD-04 · ALL',
    contactType: 'general',
    lines: [
      { left: 'BUILDER', right: 'KACPER GARBACINSKI' },
      { left: 'DUAL TRACK', right: 'DEV + SERIAL FOUNDER' },
      { left: 'VENTURES FOUNDED', right: '4 BRANDS' },
      { left: 'PROJECTS DELIVERED', right: '8+ CORE / 20+ AGENCY' },
      { left: 'LOCATION', right: 'POLAND · REMOTE EU/US' },
    ],
    summary: 'Full-stack & AI engineer since age 16. Combines deep hands-on architecture with founder ownership.',
    prefill: "Hi Kacper! Just read your workshop brief on caspercooks.tech — I'd love to connect.",
    jumpHref: '#about',
    jumpLabel: 'Read full story',
  },
]

export default function ReceiptPrinter() {
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<PresetKey>('hiring')
  const [printed, setPrinted] = useState(0)
  const [copied, setCopied] = useState(false)

  const preset = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => {
          const next = !v
          if (next) playPaperRustle(0.65, 1.15)
          return next
        })
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    const onOpen = () => {
      playPaperRustle(0.65, 1.15)
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('receipt:open', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('receipt:open', onOpen)
    }
  }, [])

  // Stopniowe "drukowanie" linijek paragonu po otwarciu lub zmianie scenariusza
  useEffect(() => {
    if (!open) return
    if (reduce) {
      setPrinted(preset.lines.length + 2)
      return
    }
    setPrinted(0)
    const total = preset.lines.length + 2
    let step = 0
    const id = window.setInterval(() => {
      step++
      setPrinted(step)
      playPrinterTick()
      if (step >= total) window.clearInterval(id)
    }, 65)
    return () => window.clearInterval(id)
  }, [open, activeId, preset.lines.length, reduce])

  const prefillContact = () => {
    playPaperRustle(0.75, 0.95)
    setOpen(false)
    if (!isHome) {
      router.push('/#contact')
      return
    }
    window.dispatchEvent(
      new CustomEvent('contact:prefill', {
        detail: { type: preset.contactType, message: preset.prefill },
      }),
    )
    navigateTo('#contact')
  }

  const copyEmail = () => {
    navigator.clipboard?.writeText('kacpergarbacinski@gmail.com').catch(() => {})
    playRelayClick(1.2)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Workshop receipt printer"
          className="fixed inset-0 z-[95] grid place-items-start sm:place-items-center overflow-y-auto p-4 pt-12 sm:p-6 bg-night/80 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-lg"
          >
            {/* szczelina drukarki termicznej */}
            <div className="mx-auto w-[96%] h-4 rounded-t-md bg-gradient-to-b from-[#3d2819] to-[#1a100a] border border-cocoa-500/70 shadow-lg flex items-center justify-between px-3">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                caspercooks · thermal brief
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-mono text-xs text-paper-muted hover:text-paper px-1"
                aria-label="Close receipt printer"
              >
                ESC ×
              </button>
            </div>

            {/* paragon z ząbkowanym dołem */}
            <div className="receipt-paper px-5 sm:px-7 pt-5 pb-7 font-mono text-xs text-ink">
              <div className="grid grid-cols-2 gap-1.5 mb-5">
                {PRESETS.map((p) => {
                  const active = p.id === activeId
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        playRelayClick(1.05)
                        setActiveId(p.id)
                      }}
                      className={`px-2.5 py-2 text-[11px] uppercase tracking-[0.06em] border text-left transition-colors ${
                        active
                          ? 'border-ink bg-ink text-cream'
                          : 'border-ink/25 bg-white/30 text-ink/80 hover:border-ink/60 hover:text-ink'
                      }`}
                    >
                      {p.label}
                    </button>
                  )
                })}
              </div>

              <div className="border-y border-dashed border-ink/35 py-2.5 mb-4 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-ink/70">
                <span>{preset.code}</span>
                <span>CASPERCOOKS.TECH</span>
              </div>

              <div className="space-y-2 mb-4">
                {preset.lines.map((line, i) => (
                  <div
                    key={line.left}
                    className="flex items-baseline justify-between gap-3 transition-opacity duration-150"
                    style={{ opacity: printed > i ? 1 : 0 }}
                  >
                    <span className="text-ink/65 shrink-0">{line.left}</span>
                    <span className="flex-1 border-b border-dotted border-ink/25 mx-1" aria-hidden="true" />
                    <span className="font-semibold text-ink text-right">{line.right}</span>
                  </div>
                ))}
              </div>

              <div
                className="pt-3 mt-3 border-t border-dashed border-ink/30 transition-opacity duration-200"
                style={{ opacity: printed > preset.lines.length ? 1 : 0 }}
              >
                <p className="font-display text-base leading-snug text-ink/90 mb-5">{preset.summary}</p>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={prefillContact}
                    className="seal-btn w-full !min-h-[42px] !pl-4 !pr-4 !py-2.5 !text-xs"
                  >
                    <span>Tear off &amp; pre-fill letter</span>
                    <span className="seal-btn__arrow" aria-hidden="true">→</span>
                  </button>
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playRelayClick(0.95)
                        setOpen(false)
                        if (!isHome) {
                          router.push(`/${preset.jumpHref}`)
                          return
                        }
                        navigateTo(preset.jumpHref)
                      }}
                      className="px-3 py-2 border border-ink/30 hover:border-ink text-ink/85 hover:text-ink text-[11px] uppercase tracking-[0.08em] transition-colors text-center"
                    >
                      {preset.jumpLabel}
                    </button>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="px-3 py-2 border border-dashed border-ink/35 hover:border-ink text-ink/80 hover:text-ink text-[11px] uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                    >
                      {copied ? '✓ Copied email' : 'Copy email'}
                    </button>
                  </div>
                  <Link
                    href="/blog/gothic-2-ai-agents"
                    onClick={() => {
                      playPaperRustle(0.55, 1.05)
                      setOpen(false)
                    }}
                    className="block pt-2.5 mt-2 border-t border-dotted border-ink/25 text-center text-[11px] uppercase tracking-[0.1em] text-[#9a3412] hover:text-ink transition-colors"
                  >
                    New field log: Gothic II mod with AI agents →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
