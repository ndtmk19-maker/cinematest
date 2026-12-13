import { useEffect, useState } from 'react'
import { beep, setSound, startProjector, stopProjector, swish } from '../lib/audio'
import { useI18n } from '../lib/i18n'
import { Wordmark } from './ui'

/**
 * Opening "reel": the neon CINEMA sign of the real Garden City entrance flickers on → Academy leader countdown
 * → the projector beam finds the TMV wordmark → the letterbox opens onto the homepage.
 */
type Phase = 'gate' | 'leader' | 'beam' | 'open' | 'done'

export default function Opening({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const [phase, setPhase] = useState<Phase>('gate')
  const [n, setN] = useState(3)

  const finish = () => {
    stopProjector()
    setPhase('done')
    sessionStorage.setItem('tmv-opened', '1')
    onDone()
  }

  const start = (sound: boolean) => {
    setSound(sound)
    startProjector()
    setPhase('leader')
  }

  useEffect(() => {
    if (phase !== 'leader') return
    beep(1000, 0.12)
    const id = setInterval(() => {
      setN((x) => {
        if (x <= 1) {
          clearInterval(id)
          setPhase('beam')
          return 1
        }
        beep(1000, 0.12)
        return x - 1
      })
    }, 750)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'beam') {
      const a = setTimeout(() => {
        swish(1.3)
        setPhase('open')
      }, 2600)
      return () => clearTimeout(a)
    }
    if (phase === 'open') {
      const b = setTimeout(finish, 1100)
      return () => clearTimeout(b)
    }
  }, [phase])

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])

  if (phase === 'done') return null
  const opening = phase === 'open'

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden text-white" aria-label="Introduction TMV">
      {/* letterbox halves that part at the end */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-black transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)]" style={{ transform: opening ? 'translateY(-100%)' : 'none' }} />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-black transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)]" style={{ transform: opening ? 'translateY(100%)' : 'none' }} />

      <div className={`absolute inset-0 transition-opacity duration-500 ${opening ? 'opacity-0' : 'opacity-100'}`}>
        {phase === 'gate' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <div className="flicker font-display text-[13vw] font-black uppercase leading-none tracking-[0.06em] text-transparent md:text-[9.5vw]" style={{ WebkitTextStroke: '2px #ff2340', filter: 'drop-shadow(0 0 18px #ff1c3c) drop-shadow(0 0 50px #e0123c88)', fontVariationSettings: "'wdth' 112" }}>
              TMV Cinema
            </div>
            <div className="mt-6 font-mono text-[11px] uppercase tracking-[0.4em] text-white/50">Garden City · Alger</div>
            {/* One gesture enters the theatre and starts the sound (browsers require a click before audio). */}
            <button onClick={() => start(true)} className="group mt-14 font-serif text-3xl italic text-white/90 transition hover:text-white md:text-4xl">
              {t('enter')}
              <span className="mx-auto mt-3 block h-px w-0 bg-[#ff2340] transition-all duration-500 group-hover:w-full" />
            </button>
          </div>
        )}

        {phase === 'leader' && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1a1712]">
            <div className="relative aspect-square w-[min(70vh,80vw)]">
              <div className="absolute inset-0 rounded-full border-[3px] border-[#e9e2d0]/70" />
              <div className="absolute inset-[8%] rounded-full border border-[#e9e2d0]/50" />
              <div key={n} className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(rgba(233,226,208,.35) 0deg, transparent 0deg)', animation: 'leader 0.75s linear forwards' }} />
              <div className="absolute left-1/2 top-0 h-full w-px bg-[#e9e2d0]/50" />
              <div className="absolute left-0 top-1/2 h-px w-full bg-[#e9e2d0]/50" />
              <div className="absolute inset-0 flex items-center justify-center font-serif text-[min(40vh,46vw)] leading-none text-[#e9e2d0]">{n}</div>
            </div>
            <style>{`@keyframes leader { from { background: conic-gradient(rgba(233,226,208,.35) 0deg, transparent 0deg) } to { background: conic-gradient(rgba(233,226,208,.35) 360deg, transparent 360deg) } }
            @property --a { syntax: '<angle>'; inherits: false; initial-value: 0deg; }`}</style>
            <div className="pointer-events-none absolute inset-0 vignette" />
          </div>
        )}

        {(phase === 'beam' || phase === 'open') && (
          <div className="absolute inset-0 bg-black">
            {/* volumetric beam from the booth, top-centre */}
            <div
              className="absolute left-1/2 top-[-10%] h-[130%] w-[160vw] -translate-x-1/2"
              style={{
                background: 'conic-gradient(from 180deg at 50% 0%, transparent 162deg, rgba(220,214,255,0.0) 166deg, rgba(220,214,255,0.22) 176deg, rgba(255,255,255,0.32) 180deg, rgba(220,214,255,0.22) 184deg, rgba(220,214,255,0) 194deg, transparent 198deg)',
                animation: 'beamOn 1.4s ease-out both',
                filter: 'blur(6px)',
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="streaks absolute left-1/2 top-1/2 h-[46vh] w-[min(90vw,900px)] -translate-x-1/2 -translate-y-1/2" style={{ animation: 'screenOn 1.6s 0.5s ease-out both', maskImage: 'radial-gradient(closest-side, #000 55%, transparent)' }} />
              <div style={{ animation: 'logoOn 1.4s 0.9s cubic-bezier(.2,.8,.1,1) both' }}>
                <Wordmark className="relative text-[26vw] text-white md:text-[16vw]" />
              </div>
              <div className="relative mt-8 font-serif text-xl italic text-white/80" style={{ animation: 'logoOn 1s 1.6s both' }}>
                présente
              </div>
            </div>
            <style>{`@keyframes beamOn { from { opacity: 0; transform: translateX(-50%) scaleX(.2) } to { opacity: 1; transform: translateX(-50%) scaleX(1) } }
              @keyframes screenOn { from { opacity: 0; filter: brightness(3) } to { opacity: .9; filter: none } }
              @keyframes logoOn { from { opacity: 0; letter-spacing: .3em; filter: blur(14px) } to { opacity: 1; letter-spacing: 0; filter: blur(0) } }`}</style>
          </div>
        )}
      </div>

      {!opening && (
        <button onClick={finish} className="absolute bottom-6 end-6 z-10 rounded-full border border-white/25 bg-black/40 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/70 backdrop-blur hover:text-white">
          {t('skip')} →
        </button>
      )}
      <div className="grain pointer-events-none" />
    </div>
  )
}
