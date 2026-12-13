import type { Movie } from '../data/types'

/**
 * Mutable world store read inside useFrame (no React re-renders) — the pattern VIC ENP uses in
 * src/world/store.ts, here driving a cinema camera instead of a point field.
 */
export const stage = {
  progress: 0, // home scroll progress through the hero act 0..1
  curtain: 0, // 0 closed, 1 open
  lights: 1, // house lights 1 = on, 0 = dark
  mouse: { x: 0, y: 0 },
  seat: null as null | { row: number; col: number },
  hover: null as null | { row: number; col: number },
  movie: null as Movie | null,
  movieVersion: 0,
}

export function setStageMovie(m: Movie | null) {
  stage.movie = m
  stage.movieVersion++
}

const posterCache = new Map<string, HTMLImageElement>()

/** Returns a cached, decoded HTMLImageElement if ready, otherwise starts loading and invokes onLoad once ready. */
export function getPosterImage(src: string, onLoad?: () => void): HTMLImageElement | null {
  let img = posterCache.get(src)
  if (!img) {
    img = new Image()
    img.decoding = 'async'
    img.src = src
    posterCache.set(src, img)
  }
  if (img.complete && img.naturalWidth > 0) return img
  if (onLoad) {
    const notify = () => {
      if (img!.naturalWidth > 0) onLoad()
    }
    img.addEventListener('load', notify, { once: true })
  }
  return null
}

/** Eagerly fetch and decode poster URLs so they are ready before the 3D screen or filmstrip needs them. */
export function preloadPosters(urls: Array<string | undefined>, onEachLoad?: () => void) {
  for (const src of urls) {
    if (!src) continue
    const ready = getPosterImage(src, onEachLoad)
    const img = posterCache.get(src)
    if (!ready && img && typeof img.decode === 'function') {
      img.addEventListener(
        'load',
        () => {
          img.decode().then(() => onEachLoad?.(), () => {})
        },
        { once: true },
      )
    }
  }
}
