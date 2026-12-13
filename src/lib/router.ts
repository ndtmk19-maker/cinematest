import { useEffect, useState } from 'react'

export function parse(hash = location.hash) {
  const path = hash.replace(/^#/, '') || '/'
  const [p, q = ''] = path.split('?')
  return { path: p, parts: p.split('/').filter(Boolean), query: new URLSearchParams(q) }
}

type Listener = (to: string) => void
let transition: Listener | null = null
export const setTransition = (fn: Listener | null) => void (transition = fn)

/** Navigate through the letterbox transition (fade to black between "shots"). */
export function go(to: string) {
  if (transition) transition(to)
  else location.hash = to
}

export function useRoute() {
  const [r, setR] = useState(parse)
  useEffect(() => {
    const on = () => setR(parse())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}
