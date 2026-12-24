'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'
import { SectionHeader, RoomCutout, ROOM_CLS, ROOM_ROW } from '@/components/ui/Section'
import { useTheme } from '@/contexts/ThemeContext'
import { FaGraduationCap, FaMobileAlt, FaBullseye, FaRobot } from 'react-icons/fa'
import type { IconType } from 'react-icons'
import type { DeepLink } from '@/components/scrollNav'
import RowDots from '@/components/ui/RowDots'
import { playPaperRustle, playRelayClick } from '@/components/sound/paperFoley'

/**
 * Marki = papierowa uliczka ze sklepami. Pokój przy nagłówku to zawsze "coderiv" (studio aplikacji
 * z wyspy CEO) — marki są te same w obu trybach, a pokoje DEV (np. Web3 vault) nie pasują do firm.
 * Każda marka to fasada z Gemini (ta sama grafika, markiza przebarwiona na kolor marki),
 * logo na szyldzie, tagline jak neon w witrynie. Hover zapala latarnie i neon.
 * Pod fasadą papierowa tabliczka z opisem i statystykami. Treść bez zmian.
 */

interface Brand {
  name: string
  /** głęboki link: #brands/<slug> (pokoje wyspy CEO) */
  slug: string
  url: string
  tagline: string
  description: string
  stats: { label: string; value: string }[]
  icon: IconType
  logo?: string
  facade: string
  color: string
}

const brands: Brand[] = [
  {
    name: 'devs-mentoring.pl',
    slug: 'devs-mentoring',
    url: 'https://devs-mentoring.pl/',
    tagline: 'Empowering Developers Through Mentorship',
    description: 'Built a thriving community of 15 expert programming mentors helping Mid and Senior backend developers advance their careers, switch projects, and level up their skills.',
    stats: [
      { label: 'Mentors', value: '15+' },
      { label: 'Developers Helped', value: '300+' },
      { label: '5★ Reviews', value: '80+' },
    ],
    icon: FaGraduationCap,
    logo: '/logos/devs-mentoring.png',
    facade: '/sections/facade-mentoring',
    color: '#4d8ce8',
  },
  {
    name: 'coderiv',
    slug: 'coderiv',
    url: 'https://coderiv.com/',
    tagline: 'Revolutionary Mobile Learning Platform',
    description: 'Envisioning and building a mobile application that will transform how developers learn, collaborate, and grow. Creating seamless experiences for the next generation of coders.',
    stats: [
      { label: 'Platform', value: 'Mobile' },
      { label: 'Target Users', value: '10k+' },
      { label: 'Status', value: 'Building' },
    ],
    icon: FaMobileAlt,
    logo: '/logos/coderiv.png',
    facade: '/sections/facade-coderiv',
    color: '#a366e0',
  },
  {
    name: 'devs-hunting',
    slug: 'devs-hunting',
    url: 'http://devs-hunting.com/',
    tagline: 'Connecting Talent with Opportunities',
    description: 'Evaluating and coordinating delivery of development projects for clients like Redsoft. Bridging the gap between top-tier talent and meaningful work.',
    stats: [
      { label: 'Projects Delivered', value: '20+' },
      { label: 'Clients', value: 'Enterprise' },
      { label: 'Quality', value: 'Premium' },
    ],
    icon: FaBullseye,
    logo: '/logos/devs-hunting.svg',
    facade: '/sections/facade-hunting',
    color: '#e56f36',
  },
  {
    name: 'Efektywniejsi',
    slug: 'efektywniejsi',
    url: 'https://www.efektywniejsi.pl/',
    tagline: 'AI Automation & Productivity',
    description: 'Co-founded with 2 partners to teach people how to leverage AI agents and n8n automation. Conducted numerous webinars, sharing knowledge with live audiences and empowering professionals.',
    stats: [
      { label: 'People Trained', value: '200+' },
      { label: 'Webinars', value: '20+' },
      { label: 'Focus', value: 'AI & n8n' },
    ],
    icon: FaRobot,
    logo: '/logos/efektywniejsi.svg',
    facade: '/sections/facade-efektywniejsi',
    color: '#2bc48a',
  },
]


const FACADE_SIZES =
  '(min-width: 1921px) and (min-aspect-ratio: 4/5) 15vw, (min-width: 1280px) 290px, (min-width: 1024px) and (min-aspect-ratio: 4/5) 23vw, (min-width: 640px) 45vw, 78vw'

const ExternalIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
)

/**
 * `rowShown`: telefon (poziomy rząd) — wejście całego rzędu, gdy rząd wjeżdża w kadr w pionie
 * (sklepy za prawą krawędzią nie czekają na przesunięcie palcem i nie „wyskakują” w trakcie swipe'u;
 * przesunięcie y:60 nie wystaje też poza rząd, więc rząd nie ma pionowego przewijania).
 * `null` = siatka (tablet / desktop): każdy sklep wchodzi sam, jak dotąd.
 */
function Shop({ brand, index, rowShown }: { brand: Brand; index: number; rowShown: boolean | null }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const [over, setLit] = useState(false)
  // otwarcie sklepu: fasada wstaje, markiza opada, na końcu latarnie i neon zapalają się wzdłuż uliczki
  const [shut, setShut] = useState(false)
  const [hello, setHello] = useState(false)
  const lit = over || hello
  // składamy tylko sklep, którego jeszcze nie widać (bez JS i przy ograniczonym ruchu stoi od razu)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    setShut(true)
  }, [])
  const own = useInView(ref, { once: true, margin: '80px 0px 80px 0px' })
  const seen = rowShown === null ? own : rowShown
  useEffect(() => {
    if (!shut || !seen) return
    setShut(false)
    const on = window.setTimeout(() => setHello(true), 680 + index * 140)
    const off = window.setTimeout(() => setHello(false), 2600 + index * 140)
    timers.current.push(on, off)
  }, [shut, seen, index])
  const timers = useRef<number[]>([])
  useEffect(() => {
    const t = timers.current
    return () => t.forEach(clearTimeout)
  }, [])
  const hasUrl = brand.url && brand.url !== '#'
  const darkLogo = brand.name === 'Efektywniejsi'
  // przyjście z pokoju wyspy (#brands/<slug>): sklep na chwilę zapala latarnie i neon
  useEffect(() => {
    let t = 0
    const on = (e: Event) => {
      const d = (e as CustomEvent<DeepLink | null>).detail
      if (d?.id !== 'brands' || d.item !== brand.slug) return
      setLit(true)
      window.clearTimeout(t)
      t = window.setTimeout(() => setLit(false), 2200)
    }
    window.addEventListener('deeplink:arrive', on)
    return () => {
      window.removeEventListener('deeplink:arrive', on)
      window.clearTimeout(t)
    }
  }, [brand.slug])
  return (
    <article
      ref={ref}
      data-deep={brand.slug}
      data-shut={(shut && !reduce) || undefined}
      className="shop group relative flex flex-col snap-center [scroll-snap-stop:always] shrink-0 w-[78vw] sm:w-auto"
      style={{ ['--i' as string]: index }}
      onMouseEnter={() => {
        setLit(true)
        playRelayClick(0.95 + index * 0.06)
      }}
      onMouseLeave={() => setLit(false)}
      onFocus={() => setLit(true)}
      onBlur={() => setLit(false)}
    >
      {/* autorska fasada papercraft (każda marka ma własną markizę, wnętrze witryny i detale) */}
      {/* container query: napisy na szyldzie i w witrynie skalują się z szerokością fasady (a nie ekranu) */}
      <div className="shop__front">
      <div className={`relative transition-transform duration-500 ${over ? '-translate-y-2' : ''}`} style={{ aspectRatio: '720 / 795', containerType: 'inline-size' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${brand.facade}.webp`} srcSet={`${brand.facade}.webp 720w, ${brand.facade}-lg.webp 1440w`} sizes={FACADE_SIZES} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full drop-shadow-[0_24px_24px_rgba(0,0,0,0.7)]" loading="lazy" />
        {/* markiza na zawiasie — bez brudnego mix-blend-hue, naturalnie barwiony papier z grafiki marki */}
        <div aria-hidden="true" className="shop__wall absolute inset-0" />
        <div aria-hidden="true" className="shop__awning absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${brand.facade}.webp`} srcSet={`${brand.facade}.webp 720w, ${brand.facade}-lg.webp 1440w`} sizes={FACADE_SIZES} alt="" className="absolute inset-0 w-full h-full" loading="lazy" />
        </div>
        {/* latarnie — zapalają się przy hoverze */}
        {[8.6, 91.4].map((x) => (
          <span
            key={x}
            aria-hidden="true"
            className="absolute w-[34%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500 pointer-events-none"
            style={{
              left: `${x}%`,
              top: '29%',
              background: 'radial-gradient(circle, rgba(255,190,110,0.6), rgba(255,140,60,0.2) 40%, transparent 70%)',
              opacity: lit ? 1 : 0.42,
            }}
          />
        ))}
        {/* szyld ze spójnym emblematem (ikony zamiast duplikujących się nazw i ciemnych naklejek) */}
        <div className="absolute flex items-center justify-center gap-2.5 px-3" style={{ left: '8%', top: '4.6%', width: '84%', height: '17%' }}>
          {brand.logo && (brand.slug === 'devs-mentoring' || brand.slug === 'coderiv') ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brand.logo}
              alt={`${brand.name} logo`}
              className="h-[58%] w-auto max-w-[30%] shrink-0 object-contain mix-blend-multiply"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-[56%] aspect-square shrink-0 rounded-full grid place-items-center border-[1.5px] border-ink/75 text-ink"
              style={{ background: `${brand.color}22` }}
            >
              <brand.icon className="w-[54%] h-[54%]" />
            </span>
          )}
          <span className="font-display text-[clamp(0.875rem,5.8cqw,1.2rem)] leading-none text-ink whitespace-nowrap">{brand.name}</span>
        </div>
        {/* witryna z neonem zawieszonym na tle miniaturowego wnętrza */}
        <div
          className="absolute flex items-center justify-center p-[4%] pb-[10%] text-center overflow-hidden"
          style={{ left: '15.6%', top: '48.2%', width: '45%', height: '31.4%' }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(ellipse at 50% 45%, ${brand.color}48, rgba(16,10,6,0.35) 55%, transparent 80%)`,
              opacity: lit ? 1 : 0.25,
            }}
          />
          <span
            className="relative z-10 font-mono text-[clamp(0.68rem,4cqw,0.82rem)] leading-snug uppercase tracking-[0.04em] transition-all duration-500"
            style={{
              color: lit ? '#fff8eb' : 'rgba(241,228,207,0.72)',
              textShadow: lit
                ? `0 0 6px ${brand.color}, 0 0 18px ${brand.color}, 0 1px 4px rgba(0,0,0,0.9)`
                : '0 1px 4px rgba(0,0,0,0.85)',
            }}
          >
            {brand.tagline}
          </span>
          {/* delikatny odblask szyby witryny */}
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{ background: 'linear-gradient(125deg, rgba(255,244,225,0.22) 0%, transparent 32%, transparent 74%, rgba(255,230,190,0.08) 100%)' }}
          />
        </div>
      </div>
      </div>

      {/* tabliczka z opisem */}
      <div className="shop__plaque plaque relative -mt-2 mx-[4%] flex-1 flex flex-col">
        <p className="text-paper-muted leading-relaxed text-[14.5px] mb-5">{brand.description}</p>
        <dl className="pt-3 mt-auto border-t border-dashed border-cocoa-500/60 space-y-1">
          {brand.stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-3">
              <dt className="font-mono text-xs uppercase tracking-[0.12em] text-paper-dim">{stat.label}</dt>
              <dd className="font-display text-base text-accent leading-tight text-right">{stat.value}</dd>
            </div>
          ))}
        </dl>
        {hasUrl && (
          <a
            href={brand.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-arrow mt-3 -mb-2 self-start"
          >
            Visit Website
            <ExternalIcon className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </article>
  )
}

export default function BrandsShowcase() {
  const reduce = useReducedMotion()
  const { theme } = useTheme()
  // telefon (< 640 px): sklepy w poziomym rzędzie przewijanym palcem; od sm siatka
  const rowRef = useRef<HTMLDivElement>(null)
  const [isRow, setIsRow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const sync = () => setIsRow(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  const rowInView = useInView(rowRef, { once: true, margin: '-60px 0px' })
  return (
    <section id="brands" className="relative py-16 sm:py-24 scroll-mt-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className={`${ROOM_ROW} mb-10 sm:mb-16`}>
          <SectionHeader
            index={theme === 'developer' ? '04' : '03'}
            eyebrow="/brands"
            title="Building companies that empower developers"
            lead={
              <>
                From mentorship → AI automation.
                <br />
                Each venture solves real problems.
              </>
            }
          />
          {/* na mobile ukrywamy dekoracyjny pokój coderiv nad kartą 01/04 devs-mentoring, żeby nie wprowadzał w błąd */}
          <RoomCutout world="ceo" room={2} className={`hidden md:block ${ROOM_CLS}`} />
        </div>
      </div>

      {/* uliczka */}
      <div className="relative max-w-7xl mx-auto">
        {/* wskaźnik nad rzędem sklepów (telefon): widoczny w trakcie przesuwania, a nie dopiero pod sklepami */}
        <RowDots rowRef={rowRef} count={brands.length} className="sm:hidden -mt-6 mb-5" />
        {/* telefon: overflow-y hidden — rząd przewija się tylko w bok, pionowy swipe zawsze przewija stronę;
            overscroll-x contain: dojechanie do końca rzędu nie uruchamia gestu „wstecz” przeglądarki */}
        <div
          ref={rowRef}
          className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 items-stretch gap-6 sm:gap-8 lg:gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain sm:overflow-visible snap-x snap-mandatory px-4 sm:px-8 pb-6 no-scrollbar"
        >
          {brands.map((brand, index) => (
            <Shop key={brand.name} brand={brand} index={index} rowShown={isRow ? rowInView : null} />
          ))}
        </div>
        <p className="sm:hidden px-4 font-mono text-xs uppercase tracking-[0.18em] text-paper-dim text-center">swipe → 4 shops</p>
        {/* chodnik pod sklepami */}
        <div aria-hidden="true" className="hidden lg:block mx-8 -mt-[1px] h-2 rounded-full bg-gradient-to-r from-transparent via-kraft/25 to-transparent" />
      </div>

      {/* wiszący szyld CTA */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <motion.div
          // (key: stan początkowy framer czyta tylko przy montażu — po rozpoznaniu telefonu szyld montuje się od nowa, zanim wjedzie w kadr)
          key={isRow ? 'row' : 'grid'}
          className="relative mx-auto mt-24 sm:mt-28 max-w-3xl"
          // telefon: krótszy spadek (belka szyldu nie przejeżdża przez podpis „swipe → 4 shops” nad nim)
          initial={reduce ? false : { rotate: -6, y: isRow ? -12 : -40, opacity: 0 }}
          whileInView={{ rotate: [-6, 3, -1.5, 0.5, 0], y: 0, opacity: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
          style={{ transformOrigin: '50% -60px' }}
        >
          {/* drążek, na którym wisi szyld */}
          <span aria-hidden="true" className="absolute left-[10%] right-[10%] -top-[84px] h-2 rounded-full bg-gradient-to-b from-[#8d6a45] to-[#5a3e28] shadow-[0_6px_10px_rgba(0,0,0,0.6)]" />
          {/* sznurki */}
          <span aria-hidden="true" className="absolute left-[18%] -top-20 h-20 w-[2px] bg-kraft/70" />
          <span aria-hidden="true" className="absolute right-[18%] -top-20 h-20 w-[2px] bg-kraft/70" />
          <div className="hanging-sign text-center px-6 py-10 sm:px-12 sm:py-12">
            <h3 className="font-display text-3xl sm:text-4xl text-ink mb-4">Interested in Collaboration?</h3>
            <p className="text-ink/70 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
              I&apos;m always open to discussing new projects, partnerships, or opportunities to create value for the developer community.
            </p>
            <a href="#contact" onClick={() => playPaperRustle(0.6, 1.05)} className="btn-accent">
              Let&apos;s Talk <span aria-hidden="true">→</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
