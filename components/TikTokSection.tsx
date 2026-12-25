'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useSafeReducedMotion'
import { FaTiktok, FaGraduationCap, FaRocket, FaCode, FaBookOpen, FaFlag, FaArrowRight } from 'react-icons/fa'
import { useTheme } from '@/contexts/ThemeContext'
import { SectionHeader, RoomCutout, EASE } from '@/components/ui/Section'

/**
 * TikTok = pokój "Studio": telefon na statywie przed ring lightem, który "nagrywa"
 * (czerwona kropka REC + licznik czasu, gdy sekcja jest w kadrze). Treść bez zmian.
 */

const TIKTOK_URL = 'https://www.tiktok.com/@kacper.senior.dev'

function RecTimer({ run }: { run: boolean }) {
  const [s, setS] = useState(0)
  useEffect(() => {
    if (!run) return
    const id = window.setInterval(() => setS((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [run])
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return (
    <span className="tabular-nums">
      00:{mm}:{ss}
    </span>
  )
}

export default function TikTokSection() {
  const { theme } = useTheme()
  const reduce = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { margin: '-20% 0px' })

  const contentTypes = [
    { icon: FaGraduationCap, text: 'Mentor insights' },
    { icon: FaRocket, text: 'Tips & tricks' },
    { icon: FaCode, text: 'Code reviews' },
    { icon: FaBookOpen, text: 'Quick tutorials' },
  ]

  return (
    <section id="studio" className="relative pt-12 sm:pt-16 pb-12 sm:pb-16 scroll-mt-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="flex items-end justify-between gap-8 mb-14 sm:mb-16">
          <SectionHeader index={theme === 'developer' ? '05' : '04'} eyebrow={<>tiktok <span className="whitespace-nowrap">--lang=pl</span> <span className="whitespace-nowrap">--content=dev</span></>} /* flaga łamie się tylko w całości (WebKit pomijał word joiner) */ title="Programming content in Polish" />
        </div>

        <div className="grid md:grid-cols-[1fr_1.05fr] gap-14 lg:gap-20 items-center">
          {/* studio: pokój "Studio" z dioramy jako plan zdjęciowy, przed nim telefon na statywie */}
          <div ref={stageRef} className="relative pt-4 pb-10">
            <div className="relative mx-auto w-full max-w-[520px]">
              <RoomCutout room={4} sizes="(min-width: 768px) 420px, 70vw" float={false} className="w-[88%] mx-auto opacity-95" />
              {/* ciepłe światło planu */}
              <div aria-hidden="true" className="absolute inset-x-[10%] bottom-[8%] h-1/3 rounded-[50%] blur-3xl bg-[rgba(255,200,140,0.18)]" />
              <motion.a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open @kacper.senior.dev on TikTok"
                className="group absolute right-[15%] sm:right-[13%] bottom-[7.5%] block isolate"
                initial={reduce ? false : { y: 34, opacity: 0, rotate: -7 }}
                whileInView={{ y: 0, opacity: 1, rotate: 0 }}
                // telefon wchodzi dopiero, gdy pokój za nim już wstał (pop-up zależny od scrolla)
                // (próg 0.6, nie 1: obrócony element nigdy nie ma równych 100% w kadrze — telefon zostawał niewidoczny)
                viewport={{ once: true, amount: 0.6 }}
                transition={{ type: 'spring', stiffness: 150, damping: 15, delay: 0.25, opacity: { duration: 0.15, delay: 0.25 } }}
                whileHover={reduce ? undefined : { y: -6, rotate: -1 }}
              >
                {/* telefon wycięty z tektury: matowa obudowa z jasną krawędzią cięcia, ekran to wklejony wydruk, z tyłu
                    podpórka, a nick na naklejonym pasku papieru (szerszym niż telefon, więc mieści się cały) */}
                <span aria-hidden="true" className="card-phone__foot" />
                <div className="card-phone w-[5.75rem] sm:w-[7rem] aspect-[9/17]">
                  {/* ekran telefonu to ilustracja (nazwę linku daje aria-label): drobne napisy UI są częścią grafiki */}
                  <div aria-hidden="true" className="card-phone__print">
                    <Image src="/tiktok-studio-cover.webp" alt="TikTok papercraft studio preview" fill sizes="(min-width: 640px) 12rem, 10rem" className="object-cover" />
                    <span className="card-phone__ink" />
                    {/* nagrywanie */}
                    <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between font-mono text-[0.44rem] sm:text-[0.5rem] text-ink">
                      <span className="flex items-center gap-1 px-1 py-0.5 bg-cream shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
                        <span className={`w-1.5 h-1.5 rounded-full bg-[#c8321f] ${reduce ? '' : 'animate-rec'}`} />
                        REC <RecTimer run={inView && !reduce} />
                      </span>
                      <FaTiktok className="w-3 h-3 text-cream" />
                    </div>
                    {/* przycisk play: krążek z papieru */}
                    <div className="absolute inset-x-0 top-[59%] grid place-items-center">
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full grid place-items-center bg-accent shadow-[0_2px_0_rgba(0,0,0,0.35),0_5px_6px_-1px_rgba(0,0,0,0.5)]">
                        <svg className="w-4 h-4 text-night ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
                <div aria-hidden="true" className="card-phone__label">
                  <p className="text-[0.625rem] sm:text-[0.7rem] leading-tight">@kacper.senior.dev</p>
                  <p className="text-[0.5rem] sm:text-[0.5625rem] leading-tight text-ink/70">Polish dev community</p>
                </div>
                {/* cień na podłodze pokoju */}
                <span aria-hidden="true" className="absolute -left-[6%] -right-[22%] -bottom-1.5 h-3 rounded-[50%] bg-black/60 blur-[4px] -z-10" />
              </motion.a>
            </div>
          </div>

          {/* opis */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2 py-1 border border-accent/40 text-accent mb-6">
              <FaFlag className="w-3 h-3" /> Polish Content
            </span>
            <h3 className="font-display text-3xl sm:text-4xl text-paper mb-4 leading-tight">
              {theme === 'developer' ? 'Programming Mentor on TikTok' : 'Devs-Mentoring on TikTok'}
            </h3>
            <p className="text-paper-muted mb-8 text-base sm:text-lg leading-relaxed">
              {theme === 'developer'
                ? 'Sharing knowledge and experience with the Polish dev community. Short, practical content for learning.'
                : 'We promote programming mentorship through valuable content. TikTok is our platform for sharing knowledge.'}
            </p>

            {/* rodzaje treści jak klapsy filmowe */}
            <ul className="grid grid-cols-2 gap-3 mb-8">
              {contentTypes.map((item, i) => (
                <li key={item.text} className="clapper transition-transform duration-300 hover:-translate-y-1 hover:!rotate-0" style={{ rotate: `${[-1, 0.8, 0.6, -0.8][i]}deg` }}>
                  <item.icon className="w-4 h-4 shrink-0 text-ember" />
                  <span className="text-sm text-paper">{item.text}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-4">
              <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="btn-accent">
                <FaTiktok className="w-4 h-4" />
                Follow on TikTok
              </a>
              <a
                href={theme === 'founder' ? 'https://devs-mentoring.pl/' : TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 min-h-11 text-sm text-paper-muted hover:text-paper transition-colors"
              >
                {theme === 'founder' ? (
                  <>
                    Want more? Visit <span className="text-paper group-hover:text-accent transition-colors">devs-mentoring.pl</span>
                  </>
                ) : (
                  <>
                    Join the <span className="text-paper group-hover:text-accent transition-colors">Polish dev community</span>
                  </>
                )}
                <FaArrowRight className="w-3 h-3 text-paper-dim group-hover:text-accent group-hover:translate-x-1 transition" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
