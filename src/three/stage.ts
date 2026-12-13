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
