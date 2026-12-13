import { useEffect, useState } from 'react'
import type { Lang } from '../data/types'
import { onSound, setSound, soundOn } from '../lib/audio'
import { useI18n, type Key } from '../lib/i18n'
import { useSession } from '../lib/store'
import { Link, Wordmark } from './ui'

const LINKS: [string, Key][] = [
  ['/programme', 'nav_program'],
  ['/films', 'nav_films'],
  ['/experience', 'nav_experience'],
  ['/evenements', 'nav_events'],
  ['/communaute', 'nav_community'],
  ['/infos', 'nav_info'],
]

export function SoundToggle() {
  const [on, setOn] = useState(soundOn())
  useEffect(() => onSound(setOn), [])
  return (
    <button onClick={() => setSound(!on)} aria-label={on ? 'Couper le son' : 'Activer le son'} className="flex h-8 items-end gap-[3px] px-1" title={on ? 'Son activé' : 'Son coupé'}>
      {[0.5, 1, 0.7, 0.9].map((h, i) => (
        <span key={i} className="w-[3px] rounded-full bg-current transition-all" style={{ height: on ? `${h * 18}px` : '3px', animation: on ? `flicker ${0.6 + i * 0.2}s infinite` : 'none' }} />
      ))}
    </button>
  )
}

export default function Nav({ path }: { path: string }) {
  const { t, lang, setLang } = useI18n()
  const user = useSession()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 40)
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setOpen(false), [path])
  const isAdmin = path.startsWith('/admin')

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || isAdmin ? 'bg-ink/80 backdrop-blur-md' : ''}`}>
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-5 md:px-10">
          <Link to="/" className="text-[30px] text-white">
            <Wordmark />
          </Link>
          <nav className="ms-6 hidden items-center gap-1 lg:flex">
            {LINKS.map(([to, k]) => (
              <Link key={to} to={to} className={`relative rounded-full px-3.5 py-2 text-[13px] font-medium tracking-wide transition hover:text-white ${path.startsWith(to) ? 'text-white' : 'text-bone/60'}`}>
                {t(k)}
                {path.startsWith(to) && <span className="absolute inset-x-3.5 -bottom-0.5 h-px bg-magenta" />}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-3">
            <div className="hidden items-center rounded-full border border-white/15 p-0.5 sm:flex">
              {(['fr', 'ar', 'en'] as Lang[]).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest transition ${lang === l ? 'bg-white text-ink' : 'text-bone/60 hover:text-white'}`}>
                  {l === 'ar' ? 'ع' : l}
                </button>
              ))}
            </div>
            <SoundToggle />
            <Link to={user ? (user.role === 'customer' ? '/compte' : '/admin') : '/compte'} className="hidden text-[13px] text-bone/70 hover:text-white md:block">
              {user ? user.name.split(' ')[0] : t('nav_account')}
            </Link>
            <Link to="/programme" className="hidden rounded-full bg-magenta px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-ink sm:block">
              {t('book')}
            </Link>
            <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              <div className="space-y-1.5">
                <span className={`block h-px w-6 bg-white transition ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
                <span className={`block h-px w-6 bg-white transition ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </header>
      <div className={`fixed inset-0 z-40 flex flex-col justify-end overflow-hidden bg-ink p-6 pb-12 sm:p-8 sm:pb-16 transition-all duration-700 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <div className="streaks absolute inset-0 opacity-40" />
        <div className="relative space-y-1">
          {[...LINKS, ['/compte', 'nav_account'] as [string, Key]].map(([to, k], i) => (
            <Link key={to} to={to} className="block font-display text-[min(11vw,3rem)] font-black uppercase leading-[1.05] tracking-tight">
              <span style={{ transitionDelay: `${i * 50}ms` }} className={`inline-block transition duration-700 ${open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>{t(k)}</span>
            </Link>
          ))}
          <div className="flex gap-2 pt-6">
            {(['fr', 'ar', 'en'] as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase ${lang === l ? 'border-white bg-white text-ink' : 'border-white/30'}`}>
                {l === 'ar' ? 'العربية' : l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
