/**
 * Obraz gotowy do wgrania na kartę graficzną. texImage2D z <img> dekoduje plik jeszcze raz, na głównym wątku
 * (na słabym telefonie ok. 10–20 ms na pokój, akurat w pierwszych klatkach ruchu). ImageBitmap z Bloba dekoduje się
 * w tle, a samo wgranie jest wtedy prawie darmowe. Pliki są te same (z cache przeglądarki).
 * WebKit zostaje przy <img>: jego ImageBitmap inaczej traktuje przezroczystość.
 */
export type TexSource = HTMLImageElement | ImageBitmap

const viaImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => im.decode().then(() => res(im), () => res(im))
    im.onerror = rej
    im.src = src
  })

/** alpha: obraz z przezroczystością wgrywany jako premultiplied */
export async function loadTexture(src: string, alpha: boolean): Promise<TexSource> {
  if (typeof createImageBitmap === 'function' && !/^Apple/.test(navigator.vendor)) {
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
