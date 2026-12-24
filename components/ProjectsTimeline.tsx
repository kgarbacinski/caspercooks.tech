'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { usePageScrollProgress } from '@/hooks/usePageScroll'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'
import { useTheme } from '@/contexts/ThemeContext'
import { SectionHeader, EASE } from '@/components/ui/Section'
import { docTop, navigateTo, registerTarget } from '@/components/scrollNav'
import RowDots from '@/components/ui/RowDots'
import { playPaperRustle, playRelayClick } from '@/components/sound/paperFoley'

/**
 * Projekty = archiwum teczek (pokój "Infra" / "devs-mentoring").
 * Desktop: sekcja przypięta, a scroll przesuwa poziomy rząd papierowych teczek jak `git log`
 * (każda teczka = commit: hash, data, logo firmy jako pieczątka, impact na żółtej karteczce).
 * Najpierw ścieżka aktywnego trybu, potem druga. Mobile: przewijany palcem rząd teczek.
 * Treść projektów wg CV 2026.
 */

interface Project {
  id: number
  /** głęboki link: #projects/<slug> (np. pokój Web3 vault → octant) */
  slug: string
  title: string
  company: string
  year: string
  type: 'developer' | 'founder'
  tech: string[]
  description: string
  impact?: string
  highlights?: string[]
  role: string
  logo?: string
}

/** Czysty znak Golem Foundation (dwupierścieniowy monogram G w kolorze atramentu — bez poszarpanego PNG) */
function GolemStamp({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="#2a1a10" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" aria-label="Golem Foundation mark">
      <circle cx="32" cy="21" r="10.5" />
      <circle cx="32" cy="43" r="10.5" />
      <line x1="32" y1="31.5" x2="32" y2="32.5" />
      <line x1="40.5" y1="13" x2="45" y2="9" />
    </svg>
  )
}

// kolejność = `git log`: w obrębie toru od najnowszego (daty i role wg CV 2026); id stałe, bo liczy się z nich hash
const projects: Project[] = [
  {
    id: 1,
    slug: 'octant',
    title: 'Octant - Public Goods Funding',
    company: 'Golem Foundation',
    year: '02.2024-Present',
    type: 'developer',
    tech: ['Python', 'TypeScript', 'LLM / RAG', 'Temporal', 'Solidity', 'React'],
    description:
      'Built Octant V2 from scratch - architecture, agentic AI layer and smart contracts - distributing on-chain public-goods funding across multiple epochs.',
    role: 'Senior AI Engineer',
    logo: '/logos/golem.png',
    impact: 'Durable Temporal agent layer for long-running workflows; LLM spend cut via caching & model routing',
    highlights: [
      'Architected Octant V2 end-to-end: backend, smart contracts & production agentic AI layer',
      'Built durable Temporal execution with retries, checkpoints & cost budgets',
      'Cut LLM latency and token spend via semantic caching and intelligent model routing',
    ],
  },
  {
    id: 2,
    slug: 'efektywniejsi',
    title: 'Efektywniejsi AI Automation',
    company: 'Efektywniejsi',
    year: '01.2025-04.2026',
    type: 'founder',
    tech: ['LLMs', 'Temporal', 'Agentic Workflows', 'n8n', 'FastAPI'],
    description:
      "Led AI engineering for an AI-powered automation ecosystem that removes repetitive manual steps from clients' marketing operations. Shipped production agentic automations; taught via live sessions and webinars.",
    impact: '200+ people trained on AI automation; production agentic automations shipped',
    highlights: [
      'Designed production agentic workflows removing manual steps in client marketing ops',
      'Combined Temporal durability, FastAPI services, LLMs & n8n orchestration',
      'Delivered live technical webinars and workshops for 200+ practitioners',
    ],
    role: 'Co-Founder & Leading AI Engineer',
    logo: '/logos/efektywniejsi.svg',
  },
  {
    id: 10,
    slug: 'coderiv',
    title: 'coderiv Mobile App',
    company: 'coderiv.com',
    year: '2024-Present',
    type: 'founder',
    tech: ['Product Vision', 'Mobile Strategy', 'React Native'],
    description:
      'Envisioned and building a revolutionary mobile application for developers. Focused on creating seamless learning experiences and collaboration tools.',
    impact: 'In development - aiming to serve 10k+ developers',
    role: 'Founder & Product Visionary',
    logo: '/logos/coderiv.png',
  },
  {
    id: 6,
    slug: 'fathom',
    title: 'Architecture Consultant',
    company: 'Fathom Group',
    year: '08.2022-11.2022',
    type: 'developer',
    tech: ['Architecture', 'Product Strategy', 'Team Management'],
    description:
      'Shaped product vision and architecture from scratch for a UK launch. Organized and facilitated development work and strategy for the new product.',
    role: 'Architecture Consultant',
    logo: '/logos/fathom_logo.jpeg',
    impact: 'Established product vision and architecture from ground zero',
  },
  {
    id: 3,
    slug: 'dac',
    title: 'Client Products & DeFi Microservices',
    company: 'DAC Digital',
    year: '01.2022-02.2024',
    type: 'developer',
    tech: ['Python', 'GoLang', 'GraphQL', 'FastAPI', 'Django', 'AWS', 'CI/CD'],
    description:
      'Led a team of 4 (devs + PO) delivering 3 client products from scratch (AllCloud, Amini). Built Go microservices for a DeFi protocol on AWS (EC2, EKS, RDS, S3); drove Event Storming & DDD.',
    role: 'Backend Team Leader',
    logo: '/logos/dac_logo.png',
    impact: '3 client products delivered from scratch; Go microservices for a DeFi protocol on AWS',
    highlights: [
      'Led a 4-person cross-functional team (devs + PO) shipping 3 greenfield products (AllCloud, Amini)',
      'Engineered high-throughput Go microservices for a DeFi protocol on AWS EKS/RDS/S3',
      'Facilitated Event Storming & Domain-Driven Design across backend services',
    ],
  },
  {
    id: 7,
    slug: 'redbull',
    title: 'Soccer Players Platform',
    company: 'Red Bull',
    year: '06.2021-01.2022',
    type: 'developer',
    tech: ['Python', 'Django', 'PostgreSQL', 'Redis'],
    description:
      'Built a data + backend platform for scouting soccer players. Led and mentored the engineering team, combining data and backend implementations.',
    role: 'Backend Team Leader',
    logo: '/logos/redbull.png',
    impact: 'Delivered a data + backend platform for player scouting; led the engineering team',
    highlights: [
      'Unified data pipelines and Django/PostgreSQL backend for international scouting workflows',
      'Mentored engineers and owned core backend architecture & Redis performance layer',
    ],
  },
  {
    id: 5,
    slug: 'devs-mentoring',
    title: 'devs-mentoring Platform',
    company: 'devs-mentoring.pl',
    year: '03.2021-Present',
    type: 'founder',
    tech: ['Mentorship', 'Code Review', 'Python', 'Team Building'],
    description:
      'Founded and scaled a mentoring company: 15 expert mentors helping Mid and Senior developers advance their careers. Author of the training plan & materials; coaching and code review.',
    impact: '300+ developers mentored, 80+ five-star reviews',
    role: 'Founder, Mentor & Dev Leader',
    logo: '/logos/devs-mentoring.png',
  },
  {
    id: 11,
    slug: 'devs-hunting',
    title: 'devs-hunting Agency',
    company: 'devs-hunting.com',
    year: '2021-Present',
    type: 'founder',
    tech: ['Project Management', 'Client Relations', 'Team Coordination'],
    description:
      'Evaluated and coordinated delivery of development projects for clients like Redsoft. Connected top talent with meaningful opportunities.',
    impact: 'Delivered 20+ successful projects',
    role: 'Founder & Project Coordinator',
    logo: '/logos/devs-hunting.svg',
  },
  {
    id: 4,
    slug: 'invicta',
    title: 'Microservices Architecture',
    company: 'Invicta',
    year: '06.2020-06.2021',
    type: 'developer',
    tech: ['Python', 'Flask', 'FastAPI', 'Docker', 'AWS', 'Nginx', 'CI/CD'],
    description:
      'Start-up environment. Led a DevOps transition (CI/CD) and built a microservices architecture from scratch; authored ADRs with direct business ownership.',
    role: 'Senior Software Developer',
    logo: '/logos/invicta.png',
    impact: 'Same-day releases after the DevOps transition; microservices built from scratch',
  },
  {
    id: 9,
    slug: 'nokia',
    title: 'R&D Software Engineer',
    company: 'Nokia',
    year: '06.2019-06.2020',
    type: 'developer',
    tech: ['Python', 'C++', 'Flask', 'Docker', 'Kubernetes', 'PyTest'],
    description:
      'Delivered features, tests and process improvements in a large R&D organization (5G area): analyzing bugs, designing solutions and coordinating guidelines. Shared best practices through coaching and contributed to SW design decisions.',
    role: 'R&D Software Engineer',
    logo: '/logos/nokia_logo.jpg',
    impact: 'Led team management, established coding standards, mentored developers',
  },
  {
    id: 8,
    slug: 'intercars',
    title: 'Short-Term Contract',
    company: 'Inter Cars',
    year: '12.2018-06.2019',
    type: 'developer',
    tech: ['Django', 'DRF', 'JavaScript', 'HTML & CSS', 'Celery'],
    description:
      'A 6-month contract during which I developed and contributed engineering value as a Software Engineer in a monolithic application.',
    role: 'Software Engineer',
    logo: '/logos/intercars_logo.webp',
    impact: '6-month successful contract delivery',
  },
  {
    id: 12,
    slug: 'devshouse',
    title: 'C++/Python Software Engineer',
    company: 'DevsHouse',
    year: '12.2015-12.2018',
    type: 'developer',
    tech: ['C++', 'Python', 'Flask', 'REST', 'SQL', 'Docker', 'Keycloak'],
    description:
      'Started professional career while in high school. Supported companies with project estimations, designed software architecture, built and maintained microservices for e-commerce platforms.',
    role: 'C++/Python Software Engineer',
    impact: 'First full-time role at age 16, built foundation in enterprise software development',
  },
]

/** skrót "commita" dla teczki — ozdobnik w stylu git log (stały dla projektu) */
const hash = (p: Project) => ((p.id * 2654435761) >>> 0).toString(16).slice(0, 7)
const TILTS = [-1.2, 0.8, -0.6, 1.1, -0.9, 0.5]

/**
 * Miejsce teczki w przypiętym przejeździe: teczka wyjeżdża z archiwum bokiem (obrócona na grzbiecie), przy
 * wejściu w pole czytania staje frontem, a żółta karteczka z efektem odgina się znad taśmy i przykleja.
 * Z lewej strony teczka odwraca się z powrotem. W środkowych ~70% ekranu stoi nieruchomo (czyta się bez ruchu).
 * Sam transform liczony z tej samej wartości co przejazd rzędu — bez osobnych pętli i sprężyn.
 */
function FolderSlot({ x, scale, order, still, children }: { x: MotionValue<number>; scale: number; order: string; still: boolean; children: (note: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const geo = useRef({ c: 0, w: 1440 })
  const tick = useMotionValue(0)
  useEffect(() => {
    const measure = () => {
      const el = ref.current
      const track = el?.closest<HTMLElement>('[data-track]')
      if (!el || !track || !el.offsetWidth) return
      const pad = track.parentElement ? parseFloat(getComputedStyle(track.parentElement).paddingLeft) || 0 : 0
      geo.current = { c: pad + (docLeft(el) - docLeft(track) + el.offsetWidth / 2) * scale, w: window.innerWidth }
      tick.set(tick.get() + 1)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
    // order: po przełączeniu DEV ⇄ CEO teczki zmieniają kolejność, więc i miejsce w rzędzie
  }, [scale, tick, order])
  // położenie środka teczki: −1 = lewa krawędź ekranu, 1 = prawa
  const pos = useTransform([x, tick], ([v]: number[]) => ((geo.current.c + v) / geo.current.w) * 2 - 1)
  const rotateY = useTransform(pos, [-1.25, -0.72, 0.7, 1.3], still ? [0, 0, 0, 0] : [38, 0, 0, -52])
  const z = useTransform(pos, [-1.25, -0.72, 0.7, 1.3], still ? [0, 0, 0, 0] : [-120, 0, 0, -190])
  const shade = useTransform(pos, [-1.25, -0.72, 0.7, 1.3], still ? [0, 0, 0, 0] : [0.45, 0, 0, 0.6])
  const [note, setNote] = useState(true)
  useMotionValueEvent(pos, 'change', (v) => setNote(still || v < 0.74))
  return (
    <motion.div ref={ref} className="relative" style={{ rotateY, z, transformPerspective: 1300 }}>
      {children(note)}
      {/* teczka obrócona od lampy ciemnieje */}
      <motion.span data-shade="" aria-hidden="true" className="absolute inset-x-0 top-7 bottom-10 bg-night pointer-events-none" style={{ opacity: shade }} />
    </motion.div>
  )
}
const docLeft = (el: HTMLElement) => {
  let t = 0
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) t += n.offsetLeft
  return t
}

const FLAGSHIP = new Set(['octant', 'efektywniejsi', 'dac', 'redbull', 'devs-mentoring'])

function Folder({ p, i, active, note = true, onOpen }: { p: Project; i: number; active: boolean; note?: boolean; onOpen: (p: Project) => void }) {
  const isDev = p.type === 'developer'
  const isFlagship = FLAGSHIP.has(p.slug)
  const darkLogo = p.company === 'Efektywniejsi'
  return (
    <article
      data-deep={p.slug}
      data-stamp={note ? undefined : 'up'}
      onClick={() => {
        playPaperRustle(0.75, 1.02)
        onOpen(p)
      }}
      className={`folder group relative shrink-0 cursor-pointer w-[82vw] max-w-[26.25rem] sm:w-[26.25rem] lg:w-[25rem] xl:w-[26.875rem] ${isDev ? 'folder-dev' : 'folder-ceo'} ${active ? '' : 'folder-other'}`}
      style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
    >
      {/* zakładka teczki: hash commita + data */}
      <div className="folder-tab">
        <span className="text-accent">{hash(p)}</span>
        <span className="text-paper-dim">·</span>
        <span>{p.year}</span>
      </div>
      <div className="folder-body">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] px-2 py-1 border border-ink/30 text-ink/75">
              <span className={`w-1.5 h-1.5 rounded-full ${isDev ? 'bg-[#136f45]' : 'bg-[#c24518]'}`} />
              {isDev ? 'dev track' : 'ceo track'}
            </span>
            {isFlagship && (
              <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] px-1.5 py-0.5 border border-[#9e3310]/70 text-[#8c2b0b] -rotate-2">
                flagship
              </span>
            )}
          </div>
          {/* logo firmy jako czysta pieczątka tuszowa (Golem = czysty SVG mark, jasne logo = mix-blend-multiply) */}
          <div className="stamp-logo overflow-hidden" aria-hidden={!p.logo}>
            {p.slug === 'octant' ? (
              <GolemStamp className="w-10 h-10" />
            ) : p.logo ? (
              <Image
                src={p.logo}
                alt={`${p.company} logo`}
                width={60}
                height={60}
                className={`object-contain ${
                  darkLogo
                    ? 'w-[88%] h-[88%] rounded-full bg-cocoa-900 p-1.5'
                    : 'w-[74%] h-[74%] mix-blend-multiply contrast-125'
                }`}
              />
            ) : (
              <span className="font-display text-xl text-ink/70">{p.company.slice(0, 2)}</span>
            )}
          </div>
        </div>
        <h3 className="font-display text-[26px] leading-[1.1] text-paper mb-2">{p.title}</h3>
        <p className="font-mono text-xs text-paper-dim mb-4">
          {p.company} • {p.role}
        </p>
        <p className="text-[15px] text-paper-muted leading-relaxed mb-5">{p.description}</p>
        <div className="flex flex-wrap gap-1.5 mb-8">
          {p.tech.map((t) => (
            <span key={t} className="label-chip">
              {t}
            </span>
          ))}
        </div>
        <div className="mb-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              playPaperRustle(0.75, 1.02)
              onOpen(p)
            }}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink underline decoration-ink/35 underline-offset-4 group-hover:text-[#7c260a] group-hover:decoration-[#7c260a] transition-colors"
          >
            <span>Open dossier</span>
            <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">↗</span>
          </button>
        </div>
      </div>
      {/* impact na żółtej karteczce przyklejonej do teczki */}
      <div className="note-flap" data-up={note ? undefined : true} style={{ ['--i' as string]: i % 4 }}>
      <div className="sticky-note">
        <span className="block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink/80 mb-1">Impact &amp; Results</span>
        <span className="block text-[13.5px] leading-snug text-ink">
          {p.impact ||
            'Successfully delivered complex solution with high code quality and performance. Collaborated with cross-functional teams to exceed client expectations.'}
        </span>
      </div>
      </div>
    </article>
  )
}

/** Otwarta teczka akt (modal 3D): pełny widok projektu + nawigacja między commitami + szybki skok do kontaktu */
function DossierModal({
  project,
  ordered,
  onClose,
  onSelect,
}: {
  project: Project
  ordered: Project[]
  onClose: () => void
  onSelect: (p: Project) => void
}) {
  const idx = ordered.findIndex((x) => x.id === project.id)
  const prev = ordered[(idx - 1 + ordered.length) % ordered.length]
  const next = ordered[(idx + 1) % ordered.length]
  const isDev = project.type === 'developer'
  const darkLogo = project.company === 'Efektywniejsi'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') {
        playPaperRustle(0.5, 0.95)
        onSelect(prev)
      }
      if (e.key === 'ArrowRight') {
        playPaperRustle(0.5, 1.05)
        onSelect(next)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onSelect, prev, next])

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} dossier`}
      className="fixed inset-0 z-[90] grid place-items-center p-4 sm:p-8 bg-night/80 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        key={project.id}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 28, rotateX: -14, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        style={{ transformPerspective: 1200 }}
        className="relative w-full max-w-2xl max-h-[88svh] overflow-y-auto"
      >
        {/* zakładka akt */}
        <div className="inline-flex items-center gap-2 ml-6 px-4 py-1.5 font-mono text-xs text-ink/90 rounded-t-lg" style={{ background: isDev ? '#b98f5f' : '#bb7f58' }}>
          <span className="font-semibold text-[#3a1204]">commit {hash(project)}</span>
          <span className="opacity-50">·</span>
          <span>{project.year}</span>
          <span className="opacity-50">·</span>
          <span>{String(idx + 1).padStart(2, '0')}/{String(ordered.length).padStart(2, '0')}</span>
        </div>

        {/* rozłożona teczka */}
        <div className="letter-paper p-6 sm:p-10 text-ink">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] px-2.5 py-1 border border-ink/30 text-ink/80">
                <span className={`w-1.5 h-1.5 rounded-full ${isDev ? 'bg-[#136f45]' : 'bg-[#c24518]'}`} />
                {isDev ? 'dev track' : 'ceo track'}
              </span>
              {FLAGSHIP.has(project.slug) && (
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] px-2 py-0.5 border border-[#9e3310]/70 text-[#8c2b0b] -rotate-2">
                  flagship dossier
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                playRelayClick(0.85)
                onClose()
              }}
              aria-label="Close dossier"
              className="w-9 h-9 grid place-items-center border border-ink/25 hover:border-ink text-ink/70 hover:text-ink font-mono text-lg transition-colors"
            >
              ×
            </button>
          </div>

          <div className="flex items-center gap-4 mb-6">
            {(project.slug === 'octant' || project.logo) && (
              <div className="stamp-logo !w-14 !h-14 !rotate-0 !filter-none overflow-hidden shrink-0">
                {project.slug === 'octant' ? (
                  <GolemStamp className="w-9 h-9" />
                ) : (
                  <Image
                    src={project.logo!}
                    alt={`${project.company} logo`}
                    width={56}
                    height={56}
                    className={`object-contain ${darkLogo ? 'w-[86%] h-[86%] rounded-full bg-cocoa-900 p-1' : 'w-[74%] h-[74%] mix-blend-multiply contrast-125'}`}
                  />
                )}
              </div>
            )}
            <div>
              <h3 className="font-display text-3xl sm:text-4xl leading-[1.08] text-ink">{project.title}</h3>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink/75 mt-1.5">
                {project.company} · {project.role}
              </p>
            </div>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-ink/85 mb-6">{project.description}</p>

          {project.highlights && project.highlights.length > 0 && (
            <div className="mb-6">
              <span className="block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink/70 mb-2.5">Key Engineering Notes</span>
              <ul className="space-y-2 text-sm sm:text-[15px] text-ink/85">
                {project.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="text-[#a83f18] font-mono mt-0.5">▸</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* przypięta karteczka impact */}
          <div className="relative p-4 sm:p-5 mb-6 -rotate-[0.6deg]" style={{ background: 'linear-gradient(170deg, #fbe39a, #f2cd6c)', boxShadow: '0 14px 20px -12px rgba(0,0,0,0.45)' }}>
            <span className="block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-ink/80 mb-1">Impact &amp; Results</span>
            <p className="text-sm sm:text-base text-ink font-medium leading-snug">
              {project.impact ||
                'Successfully delivered complex solution with high code quality and performance. Collaborated with cross-functional teams to exceed client expectations.'}
            </p>
          </div>

          {/* stack */}
          <div className="mb-8">
            <span className="block font-mono text-xs uppercase tracking-[0.18em] text-ink/55 mb-2.5">Tools &amp; Stack</span>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span key={t} className="font-mono text-xs px-2.5 py-1 border border-ink/25 bg-[#e6d5b4]/70 text-ink">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* dolna nawigacja */}
          <div className="pt-5 border-t border-dashed border-ink/25 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playPaperRustle(0.5, 0.95)
                  onSelect(prev)
                }}
                className="px-3 py-2 border border-ink/30 hover:border-ink font-mono text-xs text-ink/80 hover:text-ink transition-colors"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  playPaperRustle(0.5, 1.05)
                  onSelect(next)
                }}
                className="px-3 py-2 border border-ink/30 hover:border-ink font-mono text-xs text-ink/80 hover:text-ink transition-colors"
              >
                Next →
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                playRelayClick(1.05)
                onClose()
                window.dispatchEvent(
                  new CustomEvent('contact:prefill', {
                    detail: {
                      type: isDev ? 'developer' : 'founder',
                      message: `Hi Kacper! Saw your "${project.title}" work at ${project.company} — I'd love to discuss a similar challenge.`,
                    },
                  }),
                )
                navigateTo('#contact')
              }}
              className="seal-btn !min-h-[40px] !pl-4 !pr-4 !py-2 !text-xs"
            >
              <span>Discuss similar work</span>
              <span className="seal-btn__arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function ProjectsTimeline() {
  const { theme } = useTheme()
  const reduce = useReducedMotion()
  const [dossier, setDossier] = useState<Project | null>(null)
  const mine = projects.filter((p) => p.type === theme)
  const other = projects.filter((p) => p.type !== theme)
  const ordered = [...mine, ...other]

  // przypięta sekcja: pionowy scroll → poziomy przejazd rzędu teczek
  const wrapRef = useRef<HTMLDivElement>(null)
  // mobile: po zmianie trybu kolejność teczek się zmienia — rząd wraca na początek
  // (inaczej przeglądarka trzyma w kadrze poprzednią pierwszą teczkę, np. Octant w trybie CEO)
  const rowRef = useRef<HTMLDivElement>(null)
  // wejście teczek liczone dla całego rzędu (wjazd w pionie), a nie dla każdej teczki osobno —
  // teczki za prawą krawędzią nie czekają z animacją na swipe i nie podjeżdżają w trakcie przesuwania
  const rowInView = useInView(rowRef, { once: true, margin: '-40px 0px' })
  useEffect(() => {
    if (rowRef.current) rowRef.current.scrollLeft = 0
  }, [theme])
  // telefon: karteczka z efektem przykleja się, gdy teczka stoi w kadrze (raz, bez zdarzeń scroll)
  const [noted, setNoted] = useState<Set<number>>(() => new Set(Array.from({ length: 20 }, (_, i) => i)))
  useEffect(() => {
    const row = rowRef.current
    if (!row || !row.offsetWidth || !('IntersectionObserver' in window)) return
    const notes = [...row.querySelectorAll<HTMLElement>('.note-flap')]
    setNoted(new Set())
    const io = new IntersectionObserver(
      (es) => {
        const hit = es.filter((e) => e.isIntersecting)
        if (!hit.length) return
        hit.forEach((e) => io.unobserve(e.target))
        setNoted((s) => new Set([...s, ...hit.map((e) => notes.indexOf(e.target as HTMLElement))]))
      },
      { threshold: 0.7 },
    )
    notes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [theme])
  const trackRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  // niski ekran (laptop 1280×720, tablet poziomo 1024×768): rząd teczek zmniejsza się tak, żeby
  // nagłówek, teczki z karteczkami i linia czasu zmieściły się między paskiem nawigacji a dołem ekranu
  const [fit, setFit] = useState({ s: 1, h: 0 })
  useEffect(() => {
    const measure = () => {
      const t = trackRef.current
      // telefon / tablet: przypięta scena jest ukryta — pasek adresu chowający się przy przewijaniu
      // wywołuje resize, a pomiar ukrytej sceny przerysowywał całą sekcję w trakcie scrolla
      if (!t || wrapRef.current?.offsetParent === null) return
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      const vh = window.innerHeight
      const head = headRef.current?.offsetHeight ?? 0
      const line = lineRef.current?.offsetHeight ?? 0
      // pasek nawigacji + odstęp pod nagłówkiem + wystająca karteczka + margines linii czasu i dołu
      const room = vh - 5 * rem - head - 2 * rem - line - 2.5 * rem - 2 * rem
      const natural = t.offsetHeight + 12 // karteczka jest w przepływie; zapas na jej obrót
      const s = Math.max(0.6, Math.min(1, room / natural))
      setFit({ s, h: t.offsetHeight * s })
      // koniec przejazdu: prawa krawędź ostatniej teczki równo z prawą krawędzią kolumny treści
      const last = t.lastElementChild as HTMLElement | null
      if (!last) return
      const pad = Math.max(2 * rem, (window.innerWidth - 72 * rem) / 2 + 2 * rem)
      setDist(Math.max(0, pad + (last.offsetLeft + last.offsetWidth) * s + pad - window.innerWidth))
    }
    measure()
    // czcionki (Fraunces) zmieniają wysokość nagłówka po załadowaniu
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [theme])
  const scrollYProgress = usePageScrollProgress(wrapRef, ['start start', 'end end'])

  // głęboki link #projects/<slug> na desktopie: pozycja pionowego scrolla, przy której przejazd
  // stawia teczkę na początku kolumny treści (x = −lewa krawędź teczki · skala, w granicach [0, dist])
  const live = useRef({ dist: 0, s: 1 })
  live.current = { dist, s: fit.s }
  useEffect(
    () =>
      registerTarget('projects', (item) => {
        const wrap = wrapRef.current
        const track = trackRef.current
        if (!wrap || !track || wrap.offsetParent === null) return null // mobile/tablet: domyślny algorytm
        const top = docTop(wrap)
        const card = item ? track.querySelector<HTMLElement>(`[data-deep="${CSS.escape(item)}"]`) : null
        const { dist: d, s: sc } = live.current
        if (!card || d <= 0) return top
        const X = Math.min(d, Math.max(0, (card.offsetLeft - track.offsetLeft) * sc))
        // x = transform(postęp, [0.08, 0.96], [0, −dist]); pierwsza teczka = start przypięcia (nagłówek, licznik 01)
        const p = X <= 0 ? 0 : 0.08 + (0.88 * X) / d
        return top + p * d
      }),
    [],
  )
  // bez dodatkowej sprężyny: scroll wygładza już Lenis (podwójne wygładzanie = opóźnienie)
  const x = useTransform(scrollYProgress, [0.08, 0.96], [0, -dist])
  const [idx, setIdx] = useState(0)
  // karteczki przyklejają się, gdy rząd teczek naprawdę jest na ekranie
  const lineSeen = useInView(lineRef, { once: true })
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const arrived = lineSeen || !mounted // bez JS karteczki są po prostu przyklejone
  useMotionValueEvent(scrollYProgress, 'change', (v) => setIdx(Math.min(ordered.length - 1, Math.floor(v * ordered.length))))

  // compact = przypięta scena na desktopie: na niskim ekranie mniejszy tytuł i bez drugiego wiersza leadu
  const header = (compact: boolean) => (
    <SectionHeader
      index="02"
      eyebrow="Projects"
      title={
        <span
          className={`font-mono tracking-normal whitespace-nowrap ${
            compact ? 'text-5xl [@media(max-height:820px)]:text-4xl' : 'text-[clamp(1.125rem,6.4vw,1.625rem)] sm:text-4xl md:text-5xl'
          }`}
        >
          git log --all --oneline
        </span>
      }
      lead={
        <>
          Dual-track journey: technical excellence + entrepreneurial ventures
          <br className={compact ? '[@media(max-height:820px)]:hidden' : ''} />
          <span className={`text-paper-dim text-base ${compact ? '[@media(max-height:820px)]:hidden' : ''}`}>
            Scroll through the archive — impact is on the sticky notes
          </span>
        </>
      }
    />
  )

  return (
    <section id="projects" className="relative scroll-mt-24">
      {/* desktop: przypięty poziomy przejazd */}
      <div ref={wrapRef} className="relative hidden lg:block" style={{ height: `calc(100vh + ${dist}px)` }}>
        <div data-pin className="sticky top-0 h-screen overflow-hidden flex flex-col [justify-content:safe_center] pt-20">
          <div ref={headRef} className="max-w-6xl w-full mx-auto px-8 mb-8 flex items-end justify-between gap-8">
            {header(true)}
            <div className="shrink-0 text-right font-mono text-xs text-paper-dim pb-2">
              <div className="text-accent text-2xl font-display tabular-nums">
                {String(idx + 1).padStart(2, '0')}
                <span className="text-paper-dim text-base"> / {String(ordered.length).padStart(2, '0')}</span>
              </div>
              <div className="mt-1 uppercase tracking-[0.18em]">{ordered[idx].type === theme ? 'current track' : 'the other track'}</div>
            </div>
          </div>
          <div data-rwd-carousel className="pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pt-6" style={fit.h ? { height: fit.h + 24 } : undefined}>
          {/* przesunięcie idzie 1:1 za scrollem (także przy reduced motion — inaczej teczki za kadrem byłyby nieosiągalne) */}
          <motion.div ref={trackRef} data-track className="flex items-start gap-10 w-max" style={{ x, scale: fit.s, transformOrigin: '0 0' }}>
            {ordered.map((p, i) => (
              <div key={p.id} className="flex items-start gap-10">
                {i === mine.length && (
                  <div className="shrink-0 self-stretch w-24 grid place-items-center">
                    <span className="[writing-mode:vertical-rl] rotate-180 px-3 py-5 bg-cream text-ink font-mono text-xs uppercase tracking-[0.24em] shadow-[0_18px_30px_-12px_rgba(0,0,0,0.9)]">
                      the other track →
                    </span>
                  </div>
                )}
                <FolderSlot x={x} scale={fit.s} order={`${theme}-${i}`} still={reduce}>
                  {(note) => <Folder p={p} i={i} active={p.type === theme} note={note && (reduce || arrived)} onOpen={setDossier} />}
                </FolderSlot>
              </div>
            ))}
          </motion.div>
          </div>
          {/* linia czasu jak kabel z impulsem = postęp */}
          <div ref={lineRef} className="max-w-6xl w-full mx-auto px-8 pt-10" aria-hidden="true">
            <div className="relative h-px bg-cocoa-500/50">
              <motion.div className="absolute inset-y-0 left-0 w-full bg-accent shadow-glow origin-left" style={{ scaleX: scrollYProgress }} />
              {ordered.map((p, i) => (
                <span
                  key={p.id}
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full ring-4 ring-night transition-colors ${i <= idx ? 'bg-accent' : 'bg-cocoa-500'}`}
                  style={{ left: `${(i / (ordered.length - 1)) * 100}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* mobile / tablet: rząd teczek przewijany palcem */}
      <div className="lg:hidden pt-20 sm:pt-28 pb-2">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 mb-6">{header(false)}</div>
        {/* wskaźnik nad rzędem: teczki są prawie tak wysokie jak ekran, więc pod nimi nie byłoby go widać w trakcie swipe'u */}
        <RowDots rowRef={rowRef} count={ordered.length} className="px-4 sm:px-8 !mb-0" />
        {/* overflow-y hidden: rząd przewija się tylko w bok (pionowy swipe na teczce zawsze przewija stronę);
            overscroll-x contain: koniec rzędu nie uruchamia gestu „wstecz” przeglądarki */}
        <div
          ref={rowRef}
          data-rwd-carousel
          className="flex gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory px-4 sm:px-8 pt-8 pb-10 no-scrollbar"
          style={{ scrollPaddingInline: '1rem' }}
        >
          {ordered.map((p, i) => (
            <motion.div
              key={p.id}
              // snap-stop: szybki flick przesuwa o jedną teczkę (na tablecie przelatywał po 4) — czyta się po kolei
              // ograniczony ruch: teczki widoczne od razu (wcześniej zostawały na opacity 0 z pierwszego renderu)
              className="snap-start [scroll-snap-stop:always] motion-reduce:!opacity-100 motion-reduce:![transform:none]"
              initial={reduce ? false : { opacity: 0, y: 30 }}
              animate={rowInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, ease: EASE, delay: Math.min(i, 3) * 0.06 }}
            >
              <div className="folder-swipe">
                <Folder p={p} i={i} active={p.type === theme} note={reduce || noted.has(i)} onOpen={setDossier} />
              </div>
            </motion.div>
          ))}
        </div>
        <p className="px-4 font-mono text-xs uppercase tracking-[0.18em] text-paper-dim text-center">swipe → {ordered.length} commits · tap any folder to open</p>
      </div>

      <AnimatePresence>
        {dossier && <DossierModal project={dossier} ordered={ordered} onClose={() => setDossier(null)} onSelect={setDossier} />}
      </AnimatePresence>
    </section>
  )
}
