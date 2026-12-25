/**
 * Obraz gotowy do wgrania na kartę graficzną. texImage2D z <img> dekoduje plik jeszcze raz, na głównym wątku
 * (na słabym telefonie ok. 10–20 ms na pokój, akurat w pierwszych klatkach ruchu). ImageBitmap z Bloba dekoduje się
 * w tle, a samo wgranie jest wtedy prawie darmowe. Pliki są te same (z cache przeglądarki).
 * WebKit nie używa ImageBitmap (inaczej traktuje przezroczystość): patrz viaCanvas.
 */
export type TexSource = HTMLImageElement | HTMLCanvasElement | ImageBitmap

const viaImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => im.decode().then(() => res(im), () => res(im))
    im.onerror = rej
    im.src = src
  })

/**
 * WebKit: tekstura z canvasa 2D w pełnym rozmiarze pliku, nie wprost z <img>. Na iPhonie (25.12.2026) pokój w Stack był
 * lewym górnym wycinkiem pliku -lg w skali 1:1; najpewniej (nie odtworzone poza iPhonem) tekstura dostała rozmiar obrazka z układu strony (195×272 px × 3), nie pliku
 * (946×1322). Dlatego: osobny zasób (blob:, bez wspólnego cache z <img srcset>) i jawny rozmiar przy rysowaniu.
 */
const viaCanvas = async (src: string): Promise<TexSource> => {
  const r = await fetch(src)
  if (!r.ok) throw new Error(`texture: ${r.status}`)
  const url = URL.createObjectURL(await r.blob())
  try {
    const im = await viaImage(url)
    const c = document.createElement('canvas')
    c.width = im.naturalWidth
    c.height = im.naturalHeight
    const x = c.getContext('2d')
    if (!x || !c.width) throw new Error('texture: canvas 2d')
    x.drawImage(im, 0, 0, c.width, c.height)
    return c
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** alpha: obraz z przezroczystością wgrywany jako premultiplied */
export async function loadTexture(src: string, alpha: boolean): Promise<TexSource> {
  if (/^Apple/.test(navigator.vendor)) {
    try {
      return await viaCanvas(src)
    } catch {
      // zwykły obrazek niżej
    }
  } else if (typeof createImageBitmap === 'function') {
    try {
      const r = await fetch(src)
      if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: alpha ? 'premultiply' : 'none' })
    } catch {
      // zwykły obrazek niżej
    }
  }
  return viaImage(src)
}

export const texSize = (im: TexSource) => ('naturalWidth' in im ? [im.naturalWidth, im.naturalHeight] : [im.width, im.height])
