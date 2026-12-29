import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import ThemeWipe from '@/components/ThemeWipe'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import { CableDivider } from '@/components/ui/Section'

export const metadata: Metadata = {
  title: 'Blog | caspercooks.tech',
  description:
    'Technical writeups on AI agents, reverse engineering, and building software from scratch.',
  alternates: { canonical: '/blog' },
}

export default function BlogIndexPage() {
  return (
    <>
      <ThemeWipe />
      <ReceiptPrinter />
      <Navigation />

      <main className="min-h-[82vh] overflow-x-clip pt-28 sm:pt-36 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <header className="max-w-3xl">
            <p className="eyebrow mb-3">
              <span className="inline-flex items-center gap-2 text-accent mr-3">
                <span className="w-6 h-px bg-accent shadow-glow" aria-hidden="true" />
                WORKSHOP ARCHIVE
              </span>
              Technical notes &amp; writeups
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-paper">
              Notes from the workshop
            </h1>
            <p className="mt-5 text-lg text-paper-muted max-w-2xl">
              Writeups on building with AI agents, digging into old binaries, and what actually fails once you run the
              code for real.
            </p>
          </header>

          <CableDivider className="my-8" />

          <div className="space-y-8">
            <Link
              href="/blog/gothic-2-ai-agents"
              className="folder block group focus-visible:outline-2 focus-visible:outline-accent"
            >
              <div className="folder-tab">
                <span className="text-accent font-semibold">LOG 01</span>
                <span>·</span>
                <span>DEC 2026</span>
                <span>·</span>
                <span>~8 MIN READ</span>
              </div>
              <div className="folder-body grid md:grid-cols-[1.15fr_0.85fr] gap-6 sm:gap-8 items-center">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {['AI Agents', 'Gothic II / ZenGin', 'Daedalus', 'E2E Testing'].map((tag) => (
                      <span key={tag} className="label-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl leading-tight text-ink group-hover:underline decoration-ink/50 underline-offset-4">
                    Building a Gothic II Mod with AI Agents (and Where They Broke)
                  </h2>
                  <p className="mt-3 text-[15.5px] sm:text-[16px] leading-relaxed text-ink/85">
                    Two parallel agents helped ship Echoes of Irdorath 1.0.0 on a 2002 engine. 44/44 mock tests passed
                    before the real game rejected it on boot, and 16 overnight E2E runs missed 3 bugs I hit playing
                    myself.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ink font-semibold">
                    <span>Read post</span>
                    <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </span>
                </div>

                <div className="relative p-4 sm:p-5 bg-[radial-gradient(ellipse_at_50%_38%,#2b1d13,#120b07_78%)] border border-ink/30 shadow-lg -rotate-1 group-hover:rotate-0 transition-transform duration-300">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/blog/echa-irdorath/hero-diorama.webp"
                    alt="Papercraft diorama of the Esmeralda ship in Khorinis harbour"
                    width={941}
                    height={694}
                    className="block w-full h-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.75)]"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
