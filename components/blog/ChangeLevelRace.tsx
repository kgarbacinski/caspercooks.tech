'use client'

import { useState } from 'react'
import { playRelayClick } from '@/components/sound/paperFoley'

type Mode = 'overnight' | 'player' | 'fixed'

const MODES: {
  id: Mode
  label: string
  note: string
  lines: { step: string; text: string; addr: string; hi?: 'bad' | 'good' }[]
}[] = [
  {
    id: 'overnight',
    label: 'Overnight test',
    note: 'The automated runner saved and reloaded before talking to NPCs in Khorinis, which ran plugin init a second time and hid the wipe.',
    lines: [
      { step: '1', text: 'oCGame::ChangeLevel runs startup scripts', addr: '0x6C78DE' },
      { step: '2', text: 'Mod patches 91 dialogues during init', addr: 'PoFinale_Dialogi()' },
      { step: '3', text: 'Engine rebuilds C_INFO pointers, wiping all 91 patches', addr: '0x6C7A22', hi: 'bad' },
      { step: '4', text: 'Runner injects F5 + F9 (save/reload) -> init runs again, test passes', addr: 'hidden', hi: 'good' },
    ],
  },
  {
    id: 'player',
    label: 'Playing normally',
    note: 'Walking straight off the ship to Lares without reloading first leaves every patched dialogue wiped.',
    lines: [
      { step: '1', text: 'oCGame::ChangeLevel runs startup scripts', addr: '0x6C78DE' },
      { step: '2', text: 'Mod patches 91 dialogues during init', addr: 'PoFinale_Dialogi()' },
      { step: '3', text: 'Engine rebuilds C_INFO pointers, wiping all 91 patches', addr: '0x6C7A22', hi: 'bad' },
      { step: '4', text: 'You talk to Lares right away -> no "END" option, 69 old lines still live', addr: 'broken', hi: 'bad' },
    ],
  },
  {
    id: 'fixed',
    label: 'After fix',
    note: 'Re-applying all 91 patches on the first rendered frame via LeGo_FrameFunctions runs strictly after 0x6C7A22.',
    lines: [
      { step: '1', text: 'Dialogue closes -> outro videos -> TriggerChangeLevel (0 ship frames)', addr: '0x6C7AF0' },
      { step: '2', text: 'Engine finishes startup scripts (0x6C78DE) and pointer rebuild (0x6C7A22)', addr: 'done' },
      { step: '3', text: 'First rendered frame fires LeGo_FrameFunctions -> re-applies all 91 patches', addr: 'frame 1', hi: 'good' },
      { step: '4', text: 'Epilogue waits >= 10 frames & 1,000 ms (6.9 s); Lares has "END" immediately', addr: '50/50 pass', hi: 'good' },
    ],
  },
]

export default function ChangeLevelRace() {
  const [mode, setMode] = useState<Mode>('player')
  const current = MODES.find((m) => m.id === mode) ?? MODES[1]

  return (
    <figure className="my-8 border border-cocoa-500/60 bg-cocoa-900/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-cocoa-500/40">
        <span className="font-mono text-xs text-paper-muted">oCGame::ChangeLevel execution order</span>
        <div className="flex flex-wrap gap-1 font-mono text-xs">
          {MODES.map((m) => {
            const active = m.id === mode
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playRelayClick(1.04)
                  setMode(m.id)
                }}
                aria-pressed={active}
                className={`px-2.5 py-1 border transition-colors ${
                  active
                    ? 'bg-cream text-ink border-cream font-medium'
                    : 'bg-transparent text-paper-muted border-cocoa-500/60 hover:text-paper hover:border-cocoa-500'
                }`}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </div>

      <ol className="space-y-2 font-mono text-[12.5px] leading-snug">
        {current.lines.map((line) => (
          <li
            key={line.step}
            className={`flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4 px-3 py-2 border-l-2 ${
              line.hi === 'bad'
                ? 'border-[#e05a47] bg-[#e05a47]/10 text-paper'
                : line.hi === 'good'
                ? 'border-accent bg-accent/10 text-paper'
                : 'border-cocoa-500/60 bg-cocoa-800/50 text-paper-muted'
            }`}
          >
            <span>
              <span className="text-paper-dim mr-2">{line.step}.</span>
              {line.text}
            </span>
            <span className="shrink-0 text-[11px] text-paper-dim">{line.addr}</span>
          </li>
        ))}
      </ol>

      <figcaption className="mt-3.5 text-sm leading-relaxed text-paper-muted">{current.note}</figcaption>
    </figure>
  )
}
