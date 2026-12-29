'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring } from 'framer-motion'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import ThemeWipe from '@/components/ThemeWipe'
import ReceiptPrinter from '@/components/ReceiptPrinter'
import { CableDivider, EASE } from '@/components/ui/Section'
import ChangeLevelRace from '@/components/blog/ChangeLevelRace'
import { playPaperRustle, playRelayClick } from '@/components/sound/paperFoley'

function PolaroidShot({
  src,
  alt,
  caption,
  rotate = '-1deg',
  onZoom,
}: {
  src: string
  alt: string
  caption: string
  rotate?: string
  onZoom: (item: { src: string; alt: string; caption: string }) => void
}) {
  return (
    <figure className="my-10 max-w-2xl mx-auto">
      <button
        type="button"
        onClick={() => {
          playPaperRustle(0.55, 1.05)
          onZoom({ src, alt, caption })
        }}
        className="polaroid-cutout group block w-full text-left transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-accent"
        style={{ transform: `rotate(${rotate})` }}
        aria-label={`Inspect screenshot: ${caption}`}
      >
        <div className="relative overflow-hidden bg-night border border-ink/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            width={1280}
            height={832}
            loading="lazy"
            className="block w-full h-auto transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </div>
        <figcaption className="mt-3 px-1 font-display text-sm text-ink/85">{caption}</figcaption>
      </button>
    </figure>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="px-1.5 py-0.5 font-mono text-[0.83em] bg-cocoa-800/90 text-kraft border border-cocoa-500/45 rounded-[2px]">
      {children}
    </code>
  )
}

export default function GothicModArticle() {
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption: string } | null>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  const handleDioramaMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: nx * 9, y: ny * -7 })
  }

  return (
    <MotionConfig reducedMotion="user">
      <ThemeWipe />
      <ReceiptPrinter />
      <Navigation />

      {/* dyskretna nitka postępu czytania pod paskiem nawigacji */}
      <div className="fixed top-16 sm:top-20 inset-x-0 z-40 h-[2px] bg-cocoa-800/60 pointer-events-none">
        <motion.div className="h-full origin-left bg-accent shadow-glow" style={{ scaleX: progress }} />
      </div>

      <main className="relative overflow-x-clip pt-24 sm:pt-32 pb-20">
        {/* ——— HERO: spokojny tytuł + lewitująca papierowa diorama Esmeraldy (zero AI-KPI boxów) ——— */}
        <header className="max-w-5xl mx-auto px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 font-mono text-xs text-paper-muted">
            <Link
              href="/blog"
              onClick={() => playRelayClick(0.95)}
              className="hover:text-accent transition-colors"
            >
              ← back to blog
            </Link>
            <span>December 29, 2026</span>
          </div>

          <div className="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.2rem] leading-[1.08] tracking-tight text-paper text-balance">
                Building a Gothic II Mod with AI Agents (and Where They Broke)
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-paper-muted">
                How two parallel agents built Echoes of Irdorath 1.0.0 on a 2002 engine over two days, why 44/44 mock
                tests and 16 overnight runs still missed real bugs, and what I had to check myself.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs">
                <a
                  href="https://github.com/kgarbacinski/EchaIrdorath"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playRelayClick(1)}
                  className="text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent"
                >
                  github.com/kgarbacinski/EchaIrdorath ↗
                </a>
                <a
                  href="https://steamcommunity.com/sharedfiles/filedetails/?id=3863044262"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playRelayClick(1)}
                  className="text-paper-muted underline decoration-cocoa-500 underline-offset-4 hover:text-paper"
                >
                  Steam Workshop ↗
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.08 }}
              onPointerMove={handleDioramaMove}
              onPointerLeave={() => setTilt({ x: 0, y: 0 })}
              className="relative"
              style={{ perspective: 1100 }}
            >
              <div
                className="relative animate-float transition-transform duration-300 ease-out"
                style={{
                  animationDuration: '8.5s',
                  transform: `rotateY(${tilt.x * 0.5}deg) rotateX(${tilt.y * 0.5}deg)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/blog/echa-irdorath/hero-diorama.webp"
                  alt="Papercraft diorama of the Esmeralda ship docked in Khorinis harbour next to a miniature retro computer workshop"
                  width={941}
                  height={694}
                  className="relative block w-full h-auto select-none drop-shadow-[0_32px_36px_rgba(0,0,0,0.78)]"
                />
              </div>
            </motion.div>
          </div>
        </header>

        <CableDivider className="my-10 sm:my-12" />

        {/* ——— JEDNA CZYSTA, SPOKOJNA KOLUMNA ARTYKUŁU (jak ludzki wpis techniczny, bez kafelkowania) ——— */}
        <article className="max-w-[68ch] mx-auto px-4 sm:px-6 text-[17px] sm:text-[18px] leading-[1.8] text-paper/92">
          {/* Wstęp */}
          <div className="space-y-5">
            <p>
              On December 24, 2026, I gave my AI agents a simple task. <em>Gothic II: Night of the Raven</em> ends right
              after you kill the Undead Dragon on Irdorath and talk to your captain. Credits roll, and the game drops
              you back to the main menu.
            </p>

            <p>
              I wanted a mod that sails the ship back to Khorinis harbour instead, keeping your character, inventory,
              journal, and world state. By the evening of December 25,{' '}
              <strong className="text-paper font-semibold">Echoes of Irdorath (Echa Irdorath) 1.0.0</strong> was live on{' '}
              <a
                href="https://github.com/kgarbacinski/EchaIrdorath"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent"
              >
                GitHub
              </a>{' '}
              and the{' '}
              <a
                href="https://steamcommunity.com/sharedfiles/filedetails/?id=3863044262"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent"
              >
                Steam Workshop
              </a>
              .
            </p>

            <p>
              When I announced the release to Gothic players on December 25, I left AI out of the posts and kept a
              single line about the generated voice in the README. Here, I want to write down the engineering side: what
              two parallel agents pulled off on a 2002 engine, where they messed up, and what I had to catch myself.
            </p>
          </div>

          {/* Jedna papierowa kartka z pinezką na caveats */}
          <aside className="note-paper my-10 pt-9 pb-7 px-6 sm:px-8 -rotate-[0.4deg] text-[15.5px] sm:text-[16px] leading-[1.7] text-ink space-y-3">
            <span className="pin" aria-hidden="true" />
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9a3412] font-semibold">
              Two caveats up front
            </p>
            <p>
              The mod only works on the <strong className="hl">Polish 2.6 version</strong> of{' '}
              <em>Gothic II: Night of the Raven</em>, because all new dialogue and voice lines are in Polish. They are
              isolated in 4 files if someone wants to port it to English or German.
            </p>
            <p>
              I also didn&apos;t have a Windows PC on hand during development, so{' '}
              <strong className="hl">all automated tests and my own runs happened on macOS via CrossOver</strong>. Two
              friends tested the mod on Windows before release and confirmed everything worked, though I don&apos;t have
              a written report from them (no Windows version, game edition, save file, or test scope), and Union /
              GD3D11 compatibility is still untested.
            </p>
          </aside>

          {/* ——— Who did what ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-14 mb-5 tracking-tight">Who did what</h2>

          <div className="space-y-5">
            <p>
              Two agents ran in parallel across December 24 and 25.
            </p>

            <p>
              The <strong className="text-paper font-semibold">build agent</strong> did the engine and scripting work.
              It inspected the compiled Polish <Code>GOTHIC.DAT</Code>, disassembled <Code>Gothic2.exe</Code>, wrote the
              Daedalus scripts, and built a ZenKit VM simulation harness. Later it generated voice samples locally with
              VoxCPM2, set up separate CrossOver test bottles, ran overnight end-to-end tests in the real game, fixed a
              packaging layout bug right before release, and uploaded the GitHub release plus a hidden Steam Workshop
              build.
            </p>

            <p>
              The <strong className="text-paper font-semibold">release agent</strong> worked alongside it on
              distribution. It scanned roughly 590 Steam Workshop items (593-595 across runs) and 386 threads on the
              Polish modding forum theModders for existing mods and similar names, checked GothicMOD and MIT license
              terms, and hunted down real endgame saves from Gothic forums. It also wrote the pure-Python{' '}
              <Code>.vdf</Code> packager, the draft GitHub Actions workflow, and the repository docs.
            </p>

            <p>
              Before we shipped, a third reviewer agent audited the release plan and flagged 13 issues, 6 of them
              important (such as Git potentially modifying game script files on clone and missing warnings at the top of
              the draft install instructions).
            </p>

            <p>
              I didn&apos;t write Daedalus scripts or read x86 disassembly myself. I came up with the idea, asked the
              build agent to figure out automated tests on its own, listened to the voice samples, and played the mod on
              Mac. I also picked the final name after rejecting two earlier ones, logged into Steam when needed, and
              made the calls on voice licensing, announcements, and shipping.
            </p>
          </div>

          {/* ——— How the mod works on a 2002 engine ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-14 mb-5 tracking-tight">
            How the mod works on a 2002 engine
          </h2>

          <div className="space-y-5">
            <p>
              The build agent picked <strong className="text-paper font-semibold">Ninja</strong> (4.1.16+) with{' '}
              <strong className="text-paper font-semibold">Toolkit</strong> (16.0, Ikarus and LeGo) so the mod loads as
              a standalone patch without touching <Code>GOTHIC.DAT</Code> or any base game files.
            </p>

            <p>
              Before writing much code, it checked how the ending works against the compiled Polish{' '}
              <Code>GOTHIC.DAT</Code> and MDK scripts. Both had 74,651 symbols, with 20,000 of 20,284 functions and
              instances identical and none of the 284 differences touching ending, chapter, or level-transition logic.
            </p>

            <p>
              Killing the Undead Dragon doesn&apos;t actually end the game. Talking to your captain (Jack, Jorgen, or
              Torlof) calls <Code>B_Extro_Avi()</Code>, which holds the single <Code>ExitSession()</Code> call in{' '}
              <Code>GOTHIC.DAT</Code>. Disassembling <Code>oCGame::ChangeLevel</Code> in <Code>Gothic2.exe</Code>{' '}
              showed that the engine saves the current world without the hero, checks whether a saved target world
              exists, and reloads it with the player intact.
            </p>
          </div>

          {/* Surowy blok techniczny z adresami zamiast kolorowych kafelków */}
          <pre className="my-7 overflow-x-auto bg-cocoa-900/95 border border-cocoa-500/55 px-4 py-4 font-mono text-[12.5px] leading-[1.7] text-kraft">
{`B_Extro_Avi()                  @ 53459       // only ExitSession() in GOTHIC.DAT
oCGame::ChangeLevel            @ 0x6C7290    // WriteSavegame (0x6C752A), CheckIfSavegameExists (0x6C7592)
oCGame::TriggerChangeLevel     @ 0x6C7AF0    // loads NEWWORLD\\NEWWORLD.ZEN at FP_STAND_SHIP_08
zCWorld::SearchVobListByClass  @ 0x624250    // zeroes activation count (0x164) on DRAGONISLAND trigger`}
          </pre>

          <div className="space-y-5">
            <p>
              All memory access sits inside 34 lines of <Code>Silnik.d</Code>. After the ending videos, it calls{' '}
              <Code>TriggerChangeLevel</Code> to land you on the ship deck in Khorinis harbour and disables the{' '}
              <Code>DRAGONISLAND</Code> cabin trigger so you can&apos;t accidentally sail back.
            </p>

            <p>
              Restoring quests in <Code>PoFinale.d</Code> turned out to be cleaner than expected. Entering Chapter 6
              closes 117 journal topics across 120 calls, but vanilla <Code>B_CloseTopic</Code> only touches the journal
              entry and leaves each quest&apos;s mission variable alone. Reading that variable reopens 114 of the 117
              topics that were still <Code>LOG_RUNNING</Code> when you sailed, while failed and refused quests stay
              closed.
            </p>

            <p>
              Three vanilla cases don&apos;t come back: Marcos&apos;s men (lost in Chapter 3), Constantino&apos;s herbs
              (an original game bug), and <Code>TOPIC_ADDON_BDTRUESTUNG</Code>, which vanilla marks as completed rather
              than cancelled. Fortuno is checked live in Jarkendar, and 7 quests belonging to Lee, Diego, Wolf, or
              Bennet stay cancelled if that companion died on Irdorath.
            </p>

            <p>
              Before leaving the island, the patch checks which of the 11 mortal crew members died (Vatras and the three
              captains are immortal there, and Mario is a traitor who never returns). Survivors go back to their
              Khorinis routines; fallen ones disappear and get logged in the journal.
            </p>

            <p>
              For dialogues, <Code>Lista.d</Code> patches 86 entries (69 outdated ship and crew lines hidden, 17 missing
              Chapter-6 &quot;END&quot; exits restored) and <Code>PoFinale.d</Code> fixes 5 more (Rosi&apos;s quest
              conditions, two ambient NPCs, and Seekers). Load a pre-ending save in the same session, and all 91 revert
              cleanly. There is also a voiced Harbour Messenger with 6 AI-generated lines, subtitle-only reactions for
              Hagen, Andre, Pyrokar, and Garond, and reused original voice lines for 7 companions if you skipped talking
              to them on the island.
            </p>

            <p>
              To avoid clicking old Windows packing tools, the release agent wrote a 90-line pure-Python{' '}
              <Code>.vdf</Code> builder (<Code>narzedzia/paczka.py</Code>) with zero dependencies (the build agent later
              fixed the Ninja folder layout in it). It converts UTF-8 to <Code>cp1250</Code>, packs{' '}
              <Code>PSVDSC_V2.00</Code> with a fixed timestamp, verifies SHA-256 hashes of Ninja and Toolkit, and
              refuses to cut a release unless the output matches the exact hash tested in-game (
              <Code>be7521dd...</Code>). GitHub Actions only opens a draft release; a human publishes it.
            </p>
          </div>

          {/* ——— Five places where the agents broke ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-16 mb-5 tracking-tight">
            Five places where the agents broke
          </h2>

          <p className="mb-8">
            Reading the logs from those two days is much less clean than the summary above. Here are the five places
            where the agents got it wrong.
          </p>

          {/* 1 */}
          <h3 className="font-display text-xl sm:text-2xl text-paper mt-10 mb-3">
            1. A first architecture reversed 47 minutes later
          </h3>
          <div className="space-y-4">
            <p>
              In its first technical report on December 24 (14:12 PL), the build agent recommended rolling the world
              back from Chapter 6 to Chapter 5 upon returning to Khorinis, because 17 NPCs (including Lares, Hagen,
              Bennet, and Milten) lose their &quot;END&quot; dialogue option in Chapter 6.
            </p>
            <p>
              Forty-seven minutes later (14:59 PL), in the very next report, it walked that back. Rolling back to
              Chapter 5 brings back ship-hunting and crew-recruitment dialogues and messes up world state. Staying in
              Chapter 6 with a custom post-ending variable lets vanilla scripts retire the dragon storyline on their
              own, so the patch only has to restore the 17 missing exits and clean up the remaining contradictions.
            </p>
          </div>

          {/* 2 */}
          <h3 className="font-display text-xl sm:text-2xl text-paper mt-12 mb-3">
            2. 44/44 simulation tests passed, and the real game rejected it on boot
          </h3>
          <div className="space-y-4">
            <p>
              Before starting the real game, the build agent built a ZenKit VM simulation harness with mocked engine and
              library calls. It ran 1,500 random journal states, checked fields on all 4,030 dialogues, ran 25,800
              condition comparisons, simulated 250 random crew lineups, and verified that it caught 6 out of 6
              deliberately broken builds. All 44 tests passed.
            </p>
            <p>
              On the very first boot inside Gothic II, the game rejected the package immediately. The real Daedalus
              parser requires functions to be defined before they are called, and the mocked compiler didn&apos;t check
              that order.
            </p>
            <p>
              Right after that fix, returning to Khorinis gave a black screen. Ninja runs plugin init during level
              loading while <Code>CurrentLevel</Code> still points to Irdorath, so the patch re-registered its sail-back
              frame function and fired <Code>TriggerChangeLevel</Code> into <Code>NEWWORLD.ZEN</Code> a second time. The
              engine cleared the world and never reloaded the terrain because the level name already matched.
            </p>
            <p>
              Later, when we renamed the mod from <Code>PoFinale</Code> to <Code>Popioły Irdorath</Code> and then{' '}
              <Code>Echa Irdorath</Code>, startup broke a third time. The agent renamed the <Code>.vdf</Code> archive
              without adding a matching inner <Code>Ninja/&lt;modname&gt;</Code> folder and init function, which Ninja
              needs to boot the patch. Even the draft repository script kept the broken layout until a pre-release check
              caught it right before GitHub publication.
            </p>
          </div>

          {/* 3 */}
          <h3 className="font-display text-xl sm:text-2xl text-paper mt-12 mb-3">
            3. 16 overnight E2E scenarios passed, and missed 3 bugs I found myself
          </h3>
          <div className="space-y-4">
            <p>
              I didn&apos;t have an old endgame save file, and I couldn&apos;t play during the day, so I let the build
              agent run the first in-game checks on its own and later that night asked it to put together a full
              end-to-end suite.
            </p>
            <p>
              It set up a runner inside a separate CrossOver bottle so it wouldn&apos;t touch my regular install or
              saves. It launched <Code>Gothic2.exe</Code> with <Code>-nomenu</Code>, injected synthetic F5 and F9
              keypresses straight into the game&apos;s key buffer instead of taking over my mouse or keyboard, and only
              ran when my Mac had been idle for at least 10 minutes.
            </p>
            <p>
              Overnight between December 24 and 25, it ran 16 scenarios on the clone: three captain-and-guild pairings
              covering all
              three captains and guilds (129/129, 133/133, and 129/129 assertions), Jarkendar and back (42/42), 24
              in-game hours (41/41), a 36-minute walk across 7 loops of the map (41/41 state checks, though 7 of 56
              walks didn&apos;t reach their waypoint), two real Fire Mage saves pulled from a Russian Gothic forum (
              <Code>savegame14</Code> and <Code>savegame15</Code>), control runs without the mod, and 3 deliberately
              broken builds that all failed as expected.
            </p>
            <p>Getting that harness to stop throwing false alarms took its own debugging:</p>
            <ul className="space-y-2 pl-5 list-disc marker:text-paper-dim text-[16px] leading-[1.7] text-paper/88">
              <li>
                On <Code>savegame15</Code>, the test flagged a missing sea map (<Code>ITWR_SEAMAP_IRDORATH</Code>), but
                a control run without the mod showed vanilla <Code>B_CaptainCallsAllOnBoard</Code> hands it to the
                captain when you set sail.
              </li>
              <li>
                A dialogue check on Brian failed because the script spawned him at the lighthouse, where vanilla bandits
                immediately killed him. Moving it to the smithy fixed it.
              </li>
              <li>
                Three NPCs failed dialogue checks simply because the test ran at night when their routines prevented
                normal conversation.
              </li>
              <li>
                Earlier in the project, despite an explicit &quot;no <Code>rm</Code>&quot; rule, the agent twice ran one
                of its own helper scripts that still had <Code>rm -rf</Code> on its working folders before fixing it.
              </li>
            </ul>
            <p>
              Once the overnight run finished green, I launched the game myself and played through the ending. In one
              manual run, I hit three bugs the entire overnight suite had missed:
            </p>
          </div>

          {/* Czysta tabela 3 bugów zamiast kolorowych boksów */}
          <div className="my-7 overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14.5px] leading-[1.6]">
              <thead>
                <tr className="border-b border-cocoa-500/70 font-mono text-[11px] uppercase tracking-[0.12em] text-paper-muted">
                  <th className="py-2.5 pr-4 font-normal">What I saw</th>
                  <th className="py-2.5 pr-4 font-normal">Why it happened</th>
                  <th className="py-2.5 font-normal">After fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-500/35 text-paper/90">
                <tr>
                  <td className="py-3 pr-4 align-top font-medium text-paper">
                    Jack and the ship flashed for 3 frames after the credits
                  </td>
                  <td className="py-3 pr-4 align-top text-paper-muted">
                    Ending videos played inside an open dialogue, so <Code>ChangeLevel</Code> waited until it closed.
                  </td>
                  <td className="py-3 align-top font-mono text-xs text-accent">0 ship frames</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 align-top font-medium text-paper">
                    Epilogue screen vanished in ~1 second
                  </td>
                  <td className="py-3 pr-4 align-top text-paper-muted">
                    Fired over the loading screen (5.8 s hidden), and Esc / right-click while skipping videos closed it.
                  </td>
                  <td className="py-3 align-top font-mono text-xs text-accent">6.9 s visible</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 align-top font-medium text-paper">
                    Lares had no &quot;END&quot; option right after returning
                  </td>
                  <td className="py-3 pr-4 align-top text-paper-muted">
                    <Code>ChangeLevel</Code> rebuilt dialogue pointers after init scripts, wiping all 91 patches until
                    reload.
                  </td>
                  <td className="py-3 align-top font-mono text-xs text-accent">Re-applied frame 1</td>
                </tr>
              </tbody>
            </table>
          </div>

          <PolaroidShot
            src="/blog/echa-irdorath/epilog.jpg"
            alt="In-game screenshot of the Epilogue: Return to Khorinis chapter screen displayed on the ship deck in Khorinis harbour"
            caption="Epilogue: Return to Khorinis (after the fix: 0 ship flash frames, 6.9 s on screen)"
            rotate="-0.8deg"
            onZoom={setLightbox}
          />

          <div className="space-y-4">
            <p>
              That third bug wasn&apos;t specific to Lares. All 91 dialogue patches were broken (17 restored
              &quot;END&quot; exits, 69 hidden ship dialogues, and 5 extra fixes). Sixteen automated scenarios missed it
              because{' '}
              <strong className="text-paper font-semibold">
                the overnight test only checked dialogues after saving and reloading the game
              </strong>
              .
            </p>
          </div>

          <ChangeLevelRace />

          <div className="space-y-4">
            <p>
              Once I reported what I saw, the agent moved the videos and level transition to run after closing the
              dialogue, delayed the Epilogue screen until the world had been visible for at least 10 frames and 1,000 ms
              with keys released, and re-applied all 91 dialogue patches on the first rendered frame via{' '}
              <Code>LeGo_FrameFunctions</Code>.
            </p>
            <p>
              It also added a pre-reload test, verified the old build failed all three checks on 2 out of 2 runs, and
              re-ran regression (50/50 on the full ending and pre/post-reload flow, 145/145 on dialogues and quests).
            </p>
          </div>

          {/* 4 */}
          <h3 className="font-display text-xl sm:text-2xl text-paper mt-12 mb-3">
            4. No ears: 10/10 speech-to-text on distorted audio
          </h3>
          <div className="space-y-4">
            <p>
              The Harbour Messenger has 6 spoken Polish lines generated locally with{' '}
              <strong className="text-paper font-semibold">VoxCPM2</strong> (Apache-2.0, picked over Supertonic 3 and
              ElevenLabs&apos; free tier because of GothicMOD license compatibility).
            </p>
            <p>
              The build agent couldn&apos;t listen to audio, so it judged samples with automatic speech recognition
              (ASR) and acoustic checks. During one voice experiment (sample <Code>2b</Code>), ASR read the opening
              phrase accurately in 10 out of 10 runs.
            </p>
            <p>
              When I actually listened to it, the voice sounded off, with distortion right at the start of the line.
              Once I flagged it, the agent traced the signal chain: peak analysis still showed zero clipped peaks, but
              the raw model output already had roughness from the text prompt asking for a raspy voice, a compressor
              added about 0.6% distortion, and artificial pitch lowering of 9% made it sound synthetic.
            </p>
            <p>
              Dropping the raspy prompt, compression, and pitch shift cleared up the distortion on follow-up test
              samples, while for the public release we kept an earlier clean synthetic VoxCPM2 take that already sounded
              natural.
            </p>
          </div>

          <PolaroidShot
            src="/blog/echa-irdorath/poslaniec.jpg"
            alt="In-game screenshot of the Harbour Messenger NPC standing in Khorinis harbour with Polish dialogue subtitles"
            caption="The Harbour Messenger in Khorinis - 6 locally generated Polish lines (VoxCPM2, Apache-2.0)"
            rotate="0.8deg"
            onZoom={setLightbox}
          />

          {/* 5 */}
          <h3 className="font-display text-xl sm:text-2xl text-paper mt-12 mb-3">
            5. Agent-to-agent handoffs hit permission walls
          </h3>
          <div className="space-y-4">
            <p>
              Running two agents in parallel saved time, especially while the release agent searched 590+ Workshop
              entries and checked licenses. Passing details between them still broke down.
            </p>
            <p>
              When the release agent tried to message the build agent directly about a missing author notice in{' '}
              <Code>LICENSE</Code> and filename alignment, permission boundaries blocked the message. I had to relay
              those notes manually, and a stale <Code>.vdf</Code> folder layout almost slipped from the draft repo into
              the GitHub build before a final byte-for-byte check caught it.
            </p>
          </div>

          {/* ——— What I had to decide myself ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-16 mb-5 tracking-tight">
            What I had to decide myself
          </h2>

          <div className="space-y-5">
            <p>
              Even with the code working, the last 24 hours came down to a few calls I wouldn&apos;t hand over to an
              agent.
            </p>

            <p>
              First was naming. The working name <Code>PoFinale</Code> sounded awkward, so I asked for something that
              fit Gothic better. Our next candidate, <Code>Popioły Irdorath</Code> (&quot;Ashes of Irdorath&quot;), sat
              too close to an existing Polish mod called <em>Imperium Popiołów</em>, so I rejected that too and picked{' '}
              <strong className="text-paper font-semibold">Echa Irdorath / Echoes of Irdorath</strong> from 10
              candidates checked by the release agent.
            </p>

            <p>
              Second was voice licensing. The GothicMOD license lets anyone reuse and modify mod assets non-commercially
              and grants commercial rights to the original publishers (Pluto 13 / JoWooD), permanently. Because of that,
              we skipped tools with conflicting terms (like Supertonic 3 and ElevenLabs&apos; free tier) and shipped a
              purely synthetic VoxCPM2 voice (Apache-2.0) that doesn&apos;t imitate any real person.
            </p>

            <p>
              Third was going straight to 1.0. After the automated suite passed on Mac, my own playthrough looked good,
              and two friends tested the mod on Windows and confirmed it worked (without a written report), I decided to
              ship 1.0 directly instead of recruiting external beta testers, keeping the README upfront about the
              Mac/CrossOver test suite and telling players to back up <Code>Saves</Code>.
            </p>

            <p>
              Getting the mod onto Steam Workshop without a Windows PC also had to be stepped through manually. I logged
              into Steam inside an isolated CrossOver bottle so the build agent could verify my account and Gothic II
              license and run <Code>GothicSteamWorkshopUploader.exe</Code> to upload a hidden item. Next, I pasted the
              Workshop description and linked Ninja and Toolkit as required items. The agent installed the Polish{' '}
              <Code>workshop</Code> beta in that bottle, verified the downloaded <Code>.vdf</Code> matched our tested
              SHA-256 hash byte for byte, and ran the official mod launcher to the main menu plus a 48/49 return test
              (one Hodges dialogue failed to open once while he was animating at a whetstone, then passed 3/3 twice on
              retry). I only approved flipping the item to public after that check.
            </p>

            <p>
              Finally, on December 25, I decided to announce the mod to Gothic communities without mentioning AI, while
              keeping one clear line in the README stating that the Harbour Messenger&apos;s voice was generated with
              VoxCPM2.
            </p>
          </div>

          {/* ——— What is still unverified ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-16 mb-5 tracking-tight">
            What is still unverified
          </h2>

          <div className="space-y-4">
            <p>As of December 29, 2026, a few things are still missing or untested:</p>
            <ul className="space-y-3 pl-5 list-disc marker:text-paper-dim text-[16.5px] leading-[1.72] text-paper/90">
              <li>
                All new text and voice lines are Polish only (2.6). Other languages need a translation of 4 files.
              </li>
              <li>
                All automated runs, the Steam Workshop upload check, and my own playtesting happened on macOS via
                CrossOver. Two friends tested the mod on Windows before release and reported that everything worked, but
                there is no written report with their Windows version, game edition, save state, or test scope.
                Compatibility with Union and GD3D11 hasn&apos;t been tested either.
              </li>
              <li>
                The two real playthrough saves verified by the agent came from a Russian Gothic forum (Fire Mage with
                captain Jorgen), where Russian journal strings show as garbled text in the Polish game, so native Polish
                full-playthrough saves for Paladin and Dragon Hunter weren&apos;t covered. The automated tests killed
                the Undead Dragon by script rather than fighting it, and both the 36-minute walk test and the two
                foreign saves ran on the build right before the final three fixes.
              </li>
            </ul>
            <p className="text-[15.5px] text-paper-muted">
              Side note from my first Mac playtest: after I reported low FPS and resolution, the build agent profiled
              x87 emulation eating 57% of the main thread and boosted port FPS from 6.9 to 42.2 on a clone of my local
              test copy using a separate plugin and renderer setup, which stayed strictly out of the public mod package.
            </p>
          </div>

          {/* ——— What stuck with me ——— */}
          <h2 className="font-display text-2xl sm:text-3xl text-paper mt-16 mb-5 tracking-tight">
            What stuck with me
          </h2>

          <div className="space-y-5">
            <p>
              Agents are already very good at the tedious low-level stuff most people avoid: reading disassembled
              functions, checking 4,030 dialogue structs, writing a 90-line binary packer from scratch, and running 16
              overnight test scenarios while you sleep.
            </p>

            <p>
              Where they still trip up is pretty consistent. Mocks hide how a real engine behaves at runtime, and
              automated checks like 10/10 ASR or scripted assertions don&apos;t catch audio distortion or a 3-frame visual
              glitch. Anything hard to undo, like a public license or hitting publish on Steam, still needs a human
              checking it.
            </p>

            <p className="text-paper font-medium">
              In the end, the thing that got this mod shipped was pushing the agents out of mocks into a real copy of
              the 2002 game, and assuming their test suite could have bugs too.
            </p>

            <p>
              If you want to read the Daedalus scripts, inspect the Python <Code>.vdf</Code> builder, or try the mod on
              a Polish Gothic II save, the full code is on{' '}
              <a
                href="https://github.com/kgarbacinski/EchaIrdorath"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent"
              >
                GitHub
              </a>{' '}
              and the mod is live on the{' '}
              <a
                href="https://steamcommunity.com/sharedfiles/filedetails/?id=3863044262"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline decoration-accent/45 underline-offset-4 hover:decoration-accent"
              >
                Steam Workshop
              </a>
              .
            </p>
          </div>

          <CableDivider className="my-12" />

          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-paper-muted">
            <Link
              href="/blog"
              onClick={() => playRelayClick(0.95)}
              className="hover:text-accent transition-colors"
            >
              ← all posts
            </Link>
            <Link
              href="/"
              onClick={() => playRelayClick(0.95)}
              className="hover:text-accent transition-colors"
            >
              back to caspercooks.tech →
            </Link>
          </div>
        </article>
      </main>

      <Footer />

      {/* Lightbox powiększający zrzuty z gry */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[100] grid place-items-center p-4 sm:p-8 bg-night/90 backdrop-blur-sm cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full bg-cream p-3 sm:p-4 text-ink shadow-2xl cursor-default"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lightbox.src} alt={lightbox.alt} className="block w-full h-auto border border-ink/20" />
              <div className="mt-3 flex items-center justify-between gap-4 px-1">
                <p className="font-display text-sm sm:text-base text-ink">{lightbox.caption}</p>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="shrink-0 px-3 py-1.5 bg-ink text-cream font-mono text-xs uppercase tracking-[0.12em]"
                >
                  Close ×
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
