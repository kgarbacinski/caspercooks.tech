'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from '@/contexts/ThemeContext'
import { FaGithub, FaLinkedin, FaEnvelope, FaTiktok } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { navigateTo } from '@/components/scrollNav'
import { playPowerSurge, playRelayClick } from '@/components/sound/paperFoley'

const socialLinks = [
  { name: 'GitHub', icon: FaGithub, url: 'https://github.com/kgarbacinski' },
  { name: 'LinkedIn', icon: FaLinkedin, url: 'https://www.linkedin.com/in/kacper-garbacinski-3271b81a2/' },
  { name: 'Twitter', icon: FaXTwitter, url: 'https://x.com/KGarbacinski' },
  { name: 'TikTok', icon: FaTiktok, url: 'https://www.tiktok.com/@kacper.senior.dev' },
  { name: 'Email', icon: FaEnvelope, url: 'mailto:kacpergarbacinski@gmail.com' },
]

/**
 * Stopka w motywie papercraft: odwrotka pocztówki lotniczej (airmail border + stempel pocztowy
 * WARSAW · PL · EST. 2015) oraz przycisk „wtyczki zasilania wyspy” wracający na górę z impulsem prądu.
 */
export default function Footer() {
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const { theme } = useTheme()
  const k = theme === 'developer' ? 'dev' : 'ceo'

  const returnToIsland = () => {
    playPowerSurge()
    if (!isHome) {
      router.push('/')
      return
    }
    window.dispatchEvent(new CustomEvent('island:surge'))
    navigateTo('#')
  }

  return (
    <footer className="relative bg-cocoa-900/90 border-t border-cocoa-500/50 overflow-hidden">
      {/* lotniczy pasek pocztówki */}
      <div className="airmail-border" aria-hidden="true" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="flex items-center gap-4">
            <Link href={isHome ? '#' : '/'} onClick={() => playRelayClick(1)} className="inline-flex items-center gap-3.5 min-h-11 group" aria-label="caspercooks.tech — back to top">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/diorama/v2/avatar-${k}.webp`}
                alt=""
                aria-hidden="true"
                width={42}
                height={42}
                className="block w-10 h-10 shrink-0 rounded-full ring-2 ring-cocoa-500/80 shadow-[0_3px_0_rgba(0,0,0,0.4)] transition-[transform,box-shadow] duration-200 group-hover:-translate-y-0.5 group-hover:ring-accent"
              />
              <span>
                <span className="block font-mono text-sm text-paper group-hover:text-accent transition-colors">
                  caspercooks<span className="text-accent">.tech</span>
                </span>
                <span className="block text-xs text-paper-muted">Full-Stack Developer &amp; Serial Founder</span>
              </span>
            </Link>

            {/* okrągły stempel pocztowy */}
            <div
              aria-hidden="true"
              className="hidden sm:grid place-items-center w-16 h-16 rounded-full border border-dashed border-kraft/75 text-kraft/85 -rotate-12 font-mono text-[9px] leading-tight text-center uppercase tracking-[0.1em] select-none"
            >
              <span>
                WARSAW
                <br />
                EST.2015
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                {...(social.url.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                title={social.name}
                aria-label={social.name}
                onClick={() => playRelayClick(1.05)}
                className="w-11 h-11 grid place-items-center border border-cocoa-500/70 bg-cocoa-800/90 text-paper-muted hover:text-accent hover:border-accent/60 hover:-translate-y-0.5 transition-all"
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}

            {/* przycisk powrotu na wyspę z impulsem prądu */}
            <button
              type="button"
              onClick={returnToIsland}
              className="inline-flex items-center gap-2 h-11 px-3.5 border border-accent/45 bg-cocoa-800/95 hover:bg-accent hover:text-night text-accent font-mono text-xs uppercase tracking-[0.12em] transition-all hover:-translate-y-0.5"
              title="Back to floating island"
            >
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-current" />
              <span>Island ↑</span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-dashed border-cocoa-500/40 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-paper-dim">
          <p>© {new Date().getFullYear()} caspercooks.tech · handcrafted papercraft workshop</p>
          <button
            type="button"
            onClick={() => {
              playRelayClick(1.1)
              window.dispatchEvent(new CustomEvent('receipt:open'))
            }}
            className="hover:text-accent transition-colors"
          >
            press ⌘K for quick brief receipt →
          </button>
        </div>
      </div>
    </footer>
  )
}
