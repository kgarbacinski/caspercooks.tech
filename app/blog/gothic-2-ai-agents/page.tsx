import type { Metadata } from 'next'
import GothicModArticle from '@/components/blog/GothicModArticle'

const TITLE = 'Building a Gothic II Mod with AI Agents (and Where They Broke)'
const DESCRIPTION =
  'Two parallel AI agents helped ship Echoes of Irdorath 1.0.0 on the 2002 ZenGin engine. 44/44 mock tests passed before the game rejected the mod on boot, and 16 green overnight runs missed 3 bugs I caught playing myself.'

export const metadata: Metadata = {
  title: `${TITLE} | caspercooks.tech`,
  description: DESCRIPTION,
  alternates: { canonical: '/blog/gothic-2-ai-agents' },
  openGraph: {
    type: 'article',
    url: '/blog/gothic-2-ai-agents',
    siteName: 'caspercooks.tech',
    title: TITLE,
    description: DESCRIPTION,
    publishedTime: '2026-12-29T00:00:00.000Z',
    authors: ['Kacper Garbacinski'],
    images: [
      {
        url: '/blog/echa-irdorath/hero-diorama.jpg',
        width: 1344,
        height: 756,
        alt: 'Papercraft diorama of the Esmeralda ship docked in Khorinis harbour next to a miniature computer workshop',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    creator: '@KGarbacinski',
    images: ['/blog/echa-irdorath/hero-diorama.jpg'],
  },
}

export default function Gothic2AiAgentsPage() {
  return <GothicModArticle />
}
