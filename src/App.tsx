import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { lazy, Suspense, useEffect, useState } from 'react'
import Footer from './components/Footer'
import Nav from './components/Nav'
import Opening from './components/Opening'
import { I18nProvider } from './lib/i18n'
import { setTransition, useRoute } from './lib/router'
import { tick } from './lib/audio'
import Home from './pages/Home'

gsap.registerPlugin(ScrollTrigger)

const Program = lazy(() => import('./pages/Program'))
const Films = lazy(() => import('./pages/Films'))
const Film = lazy(() => import('./pages/Film'))
const Booking = lazy(() => import('./pages/Booking'))
const Ticket = lazy(() => import('./pages/Ticket'))
const Experience = lazy(() => import('./pages/Experience'))
const Events = lazy(() => import('./pages/Events'))
const Info = lazy(() => import('./pages/Info'))
const Account = lazy(() => import('./pages/Account'))
const Community = lazy(() => import('./pages/Community'))
const Admin = lazy(() => import('./pages/Admin'))

export let lenis: Lenis | null = null

function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

function Routes({ parts }: { parts: string[] }) {
  const [a, b] = parts
  switch (a) {
    case undefined:
      return <Home />
    case 'programme':
      return <Program />
    case 'films':
      return <Films />
    case 'film':
      return <Film id={b} />
    case 'reserver':
      return <Booking showtimeId={b} />
    case 'billet':
      return <Ticket refId={b} />
    case 'experience':
      return <Experience />
    case 'evenements':
    case 'evenement':
      return <Events id={b} />
    case 'infos':
      return <Info />
    case 'compte':
      return <Account />
    case 'communaute':
      return <Community />
    case 'admin':
      return <Admin tab={b} />
    default:
      return (
        <div className="flex min-h-screen items-center justify-center font-serif text-4xl italic">Fin de la bobine — page introuvable.</div>
      )
  }
}

function Shell() {
  const route = useRoute()
  const [closed, setClosed] = useState(false)
  const [opened, setOpened] = useState(() => sessionStorage.getItem('tmv-opened') === '1' || route.parts.length > 0)
  useSmoothScroll()

  useEffect(() => {
    setTransition((to) => {
      if (('#' + to) === location.hash || (to === '/' && !location.hash)) return
      tick()
      setClosed(true)
      setTimeout(() => {
        location.hash = to
        window.scrollTo(0, 0)
        lenis?.scrollTo(0, { immediate: true })
        setTimeout(() => setClosed(false), 80)
      }, 430)
    })
    return () => setTransition(null)
  }, [])

  useEffect(() => {
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [route.path])

  const admin = route.parts[0] === 'admin'
  return (
    <div className={`grain min-h-screen ${closed ? 'letterbox-closed' : ''}`}>
      {!opened && <Opening onDone={() => setOpened(true)} />}
      <Nav path={route.path} />
      <main key={route.path}>
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes parts={route.parts} />
        </Suspense>
      </main>
      {!admin && <Footer />}
      <div className="letterbox-top" />
      <div className="letterbox-bottom" />
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  )
}
