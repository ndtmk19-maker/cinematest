import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { Btn, Kicker, Link, SourceTag, Wordmark } from '../components/ui'
import { dzd, fullDate, hhmm, ytThumb } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { useRoute } from '../lib/router'
import { useDB } from '../lib/store'
import { swish } from '../lib/audio'

/** Collectible ticket: half premiere invitation, half film negative, with a scannable QR for staff validation. */
export function TicketCard({ refId, compact = false }: { refId: string; compact?: boolean }) {
  const { lang } = useI18n()
  const b = useDB((d) => d.bookings.find((x) => x.ref === refId))
  const st = useDB((d) => d.showtimes.find((s) => s.id === b?.showtimeId))
  const m = useDB((d) => d.movies.find((x) => x.id === st?.movieId))
  const hall = useDB((d) => d.halls.find((h) => h.id === st?.hallId))
  const [qr, setQr] = useState('')
  useEffect(() => {
    if (b) QRCode.toDataURL(`TMV|${b.ref}|${b.showtimeId}|${b.seats.join(',')}`, { margin: 1, width: 300, color: { dark: '#07060b', light: '#f2eee8' } }).then(setQr)
  }, [b?.ref])
  if (!b || !st || !m) return null
  return (
    <div className={`print-ticket relative flex w-full overflow-hidden rounded-[18px] text-white ${compact ? 'max-w-xl' : 'max-w-3xl'}`} style={{ background: m.palette.bg, boxShadow: `0 30px 120px ${m.palette.accent}33` }}>
      <div className="relative flex-1 p-6 md:p-8">
        {m.trailer && <img src={ytThumb(m.trailer, 'hq')} alt="" className="absolute inset-0 h-full w-full scale-150 object-cover opacity-30" />}
        <div className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${m.palette.bg} 30%, transparent)` }} />
        <div className="relative">
          <div className="flex items-center justify-between">
            <Wordmark className="text-3xl" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">Admit {b.seats.length}</span>
          </div>
          <div className="mt-6 font-display text-3xl font-black uppercase leading-[0.9] tracking-tight md:text-5xl" style={{ fontVariationSettings: "'wdth' 75" }}>
            {m.title}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">Date</div>
              <div className="capitalize">{fullDate(st.date, lang)}</div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">Séance</div>
              <div className="font-display text-2xl font-black text-marquee">{hhmm(st.time)}</div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">Salle</div>
              <div>{hall?.name}</div>
            </div>
            <div className="col-span-2">
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">Places</div>
              <div className="font-mono text-lg">{b.seats.join(' · ')}</div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">Total</div>
              <div className="font-mono">{dzd(b.total, lang)}</div>
            </div>
          </div>
        </div>
      </div>
      {/* perforation */}
      <div className="relative w-0 border-s-2 border-dashed border-white/25">
        <span className="absolute -top-3 -start-3 h-6 w-6 rounded-full bg-ink" />
        <span className="absolute -bottom-3 -start-3 h-6 w-6 rounded-full bg-ink" />
      </div>
      <div className="flex w-36 shrink-0 flex-col items-center justify-center gap-3 bg-bone p-4 text-ink md:w-44">
        {qr && <img src={qr} alt={`QR code du billet ${b.ref}`} className="w-full" />}
        <div className="font-mono text-[10px] font-semibold tracking-wider">{b.ref}</div>
        <div className={`rounded px-2 py-0.5 font-mono text-[9px] uppercase ${b.status === 'confirmed' ? 'bg-ink text-bone' : b.status === 'used' ? 'bg-green-700 text-white' : 'bg-crimson text-white'}`}>{b.status === 'confirmed' ? 'Valide · démo' : b.status === 'used' ? 'Utilisé' : 'Annulé'}</div>
      </div>
    </div>
  )
}

export default function Ticket({ refId }: { refId: string }) {
  const { query } = useRoute()
  const b = useDB((d) => d.bookings.find((x) => x.ref === refId))
  const [shown, setShown] = useState(!query.get('reveal'))
  useEffect(() => {
    if (shown) return
    swish(1)
    const t = setTimeout(() => setShown(true), 300)
    return () => clearTimeout(t)
  }, [])
  if (!b) return <div className="flex min-h-screen items-center justify-center font-serif text-3xl italic">Billet introuvable.</div>
  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center px-5 pt-32">
      <Kicker>Réservation confirmée · démonstration</Kicker>
      <h1 className="mt-3 text-center font-serif text-5xl italic md:text-6xl">Bonne séance.</h1>
      {/* ticket printer slot */}
      <div className="relative mt-12 w-full max-w-3xl">
        <div className="relative z-10 mx-auto h-3 w-[104%] -translate-x-[2%] rounded-full bg-black shadow-[0_6px_20px_rgba(0,0,0,.9)]" />
        <div className="-mt-1.5 overflow-hidden px-1 pb-10">
          <div style={{ transform: shown ? 'translateY(0)' : 'translateY(-110%)', transition: 'transform 1.6s cubic-bezier(.2,.8,.1,1)' }}>
            <TicketCard refId={refId} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Btn onClick={() => print()}>Télécharger / imprimer</Btn>
        <Link to="/compte" className="inline-flex items-center rounded-full border border-white/25 px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] hover:bg-white/5">
          Mon passeport
        </Link>
      </div>
      <div className="mt-8 max-w-xl text-center text-xs leading-relaxed text-ash">
        Présentez ce QR code au contrôle : il est vérifié depuis l’administration TMV (onglet Validation).{' '}
        {b.payment === 'counter' ? 'Paiement au guichet.' : 'Le paiement en ligne CIB/Edahabia sera actif après connexion à la passerelle SATIM.'}
      </div>
      <div className="mt-4">
        <SourceTag label="Transaction de démonstration — aucune valeur" tone="demo" />
      </div>
    </div>
  )
}
