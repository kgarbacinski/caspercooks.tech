import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { SoundProvider } from '@/contexts/SoundContext'

// dwa kroje: ciepły szeryf (nagłówki i tekst) pasujący do papierowej dioramy + mono dla akcentów "dev"
// pliki w repo (app/fonts/README.md): Google podmienia czcionki bez zapowiedzi i nowy build gubił ozdobny „&”
const display = localFont({ src: './fonts/fraunces-latin.woff2', weight: '100 900', style: 'normal', variable: '--font-display', adjustFontFallback: 'Times New Roman', declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD', }] })
const mono = localFont({ src: './fonts/jetbrains-mono-latin.woff2', weight: '100 800', style: 'normal', variable: '--font-mono', adjustFontFallback: 'Arial', declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD', }] })

const TITLE = 'caspercooks.tech - Developer & Founder'
const DESCRIPTION =
  '$ whoami | Full-stack developer since 2015 | Founder of coderiv, devs-mentoring & devs-hunting | Co-founded efektywniejsi | Web2 + Web3 + AI agents | Low-level programming enthusiast'

// obraz do udostępnień (1200×630, z dioramy) leży w app/opengraph-image.jpg i app/twitter-image.jpg —
// Next dopina go do og:image / twitter:image sam, tu tylko reszta kart
export const metadata: Metadata = {
  metadataBase: new URL('https://caspercooks.tech'),
  title: TITLE,
  description: DESCRIPTION,
  // imię i nazwisko w tej samej pisowni co na obrazie OG, w liście kontaktowym i w @KGarbacinski
  authors: [{ name: 'Kacper Garbacinski', url: 'https://caspercooks.tech' }],
  creator: 'Kacper Garbacinski',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'caspercooks.tech',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    creator: '@KGarbacinski',
  },
}

export const viewport: Viewport = {
  themeColor: '#0b0806',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <head>
        {/* przed hydracją: bez przywracania scrolla przez przeglądarkę (hero startuje od góry) i flaga,
            że użytkownik już sam przewija — PageEffects nie cofnie go wtedy na górę strony */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var n=performance.getEntriesByType('navigation')[0],s=JSON.parse(sessionStorage.getItem('pos')||'null');if(n&&n.type!='navigate'&&s&&s.y>40)window.__pos=s;history.scrollRestoration='manual';addEventListener('pagehide',function(){sessionStorage.setItem('pos',JSON.stringify({y:Math.round(scrollY),t:document.body.classList.contains('founder-mode')?'founder':'developer'}))})}catch(e){}['touchstart','wheel','keydown','pointerdown'].forEach(function(t){addEventListener(t,function(){window.__userScrolled=true},{once:true,passive:true})})",
          }}
        />
        {/* bez JS: elementy czekające na animację wejścia są od razu widoczne, a pokoje wyspy stoją */}
        <noscript>
          <style>{`[style*="opacity:0;"],[style$="opacity:0"]{opacity:1!important}main [style*="transform"]:not([style*="-50%"]){transform:none!important}main [style*="-50%"][style*="rotateX"]{transform:translateX(-50%)!important}[data-shade]{display:none}.hero-fit{transform:none!important}[data-room] img{filter:none!important}[data-hero]{height:auto!important}[data-hero]>div{position:relative!important}#about{margin-top:0!important}[data-scene],[data-shade]{display:none!important}[data-flow]{display:block!important}`}</style>
        </noscript>
      </head>
      <body>
        <ThemeProvider>
          <SoundProvider>
            {children}
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
