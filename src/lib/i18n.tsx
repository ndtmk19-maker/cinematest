import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { L10n, Lang } from '../data/types'

const D = {
  nav_program: { fr: 'Programme', en: 'Showtimes', ar: 'البرنامج' },
  nav_films: { fr: 'Films', en: 'Films', ar: 'الأفلام' },
  nav_experience: { fr: 'L’expérience', en: 'Experience', ar: 'التجربة' },
  nav_events: { fr: 'Événements', en: 'Events', ar: 'الفعاليات' },
  nav_community: { fr: 'Communauté', en: 'Community', ar: 'المجتمع' },
  nav_info: { fr: 'Venir', en: 'Visit', ar: 'الزيارة' },
  nav_account: { fr: 'Passeport', en: 'Passport', ar: 'جوازي' },
  book: { fr: 'Réserver', en: 'Book', ar: 'احجز' },
  book_now: { fr: 'Réserver une place', en: 'Book a seat', ar: 'احجز مقعدك' },
  trailer: { fr: 'Bande-annonce', en: 'Trailer', ar: 'الإعلان' },
  now_showing: { fr: 'À l’affiche', en: 'Now showing', ar: 'يُعرض الآن' },
  this_week: { fr: 'Cette semaine', en: 'This week', ar: 'هذا الأسبوع' },
  showtimes: { fr: 'Séances', en: 'Showtimes', ar: 'مواعيد العرض' },
  all: { fr: 'Tout', en: 'All', ar: 'الكل' },
  search: { fr: 'Rechercher un film…', en: 'Search a film…', ar: 'ابحث عن فيلم…' },
  director: { fr: 'Réalisation', en: 'Director', ar: 'إخراج' },
  cast: { fr: 'Distribution', en: 'Cast', ar: 'بطولة' },
  duration: { fr: 'Durée', en: 'Runtime', ar: 'المدة' },
  release: { fr: 'Sortie', en: 'Release', ar: 'الصدور' },
  genre: { fr: 'Genre', en: 'Genre', ar: 'النوع' },
  version: { fr: 'Version', en: 'Version', ar: 'النسخة' },
  age: { fr: 'Classification', en: 'Rating', ar: 'التصنيف' },
  enter: { fr: 'Entrer dans la salle', en: 'Enter the theatre', ar: 'ادخل القاعة' },
  with_sound: { fr: 'avec le son', en: 'with sound', ar: 'مع الصوت' },
  silent: { fr: 'en silence', en: 'silently', ar: 'بدون صوت' },
  skip: { fr: 'Passer l’intro', en: 'Skip intro', ar: 'تخطي المقدمة' },
  scroll: { fr: 'Défiler', en: 'Scroll', ar: 'مرّر' },
  unverified: { fr: 'Métadonnées en attente de vérification', en: 'Metadata pending verification', ar: 'البيانات قيد التحقق' },
  demo: { fr: 'Mode démonstration', en: 'Demo mode', ar: 'وضع تجريبي' },
  source: { fr: 'Source', en: 'Source', ar: 'المصدر' },
  price_single: { fr: 'Tarif unique', en: 'Single price', ar: 'سعر موحد' },
  seats: { fr: 'Places', en: 'Seats', ar: 'المقاعد' },
  login: { fr: 'Connexion', en: 'Sign in', ar: 'تسجيل الدخول' },
  logout: { fr: 'Déconnexion', en: 'Sign out', ar: 'خروج' },
  register: { fr: 'Créer mon passeport', en: 'Create my passport', ar: 'أنشئ جوازي' },
  watchlist: { fr: 'À voir', en: 'Watchlist', ar: 'للمشاهدة' },
  hero_kicker: { fr: 'Garden City · Alger · 3 salles · Laser 2K · Dolby 7.1', en: 'Garden City · Algiers · 3 screens · 2K laser · Dolby 7.1', ar: 'غاردن سيتي · الجزائر · 3 قاعات · ليزر 2K · دولبي 7.1' },
  hero_line: { fr: 'Le premier complexe cinématographique de la capitale.', en: 'The capital’s first multiplex cinema.', ar: 'أول مجمّع سينمائي في العاصمة.' },
  related: { fr: 'Dans la même salle obscure', en: 'You may also like', ar: 'أفلام مشابهة' },
  reviews: { fr: 'Critiques du public TMV', en: 'TMV audience reviews', ar: 'آراء جمهور TMV' },
  no_shows: { fr: 'Aucune séance publiée pour ce film.', en: 'No published showtimes for this film.', ar: 'لا توجد عروض منشورة لهذا الفيلم.' },
  footer_line: { fr: 'Vivre le cinéma, en grand.', en: 'Cinema, lived large.', ar: 'عِش السينما بحجمها الحقيقي.' },
} satisfies Record<string, L10n>

export type Key = keyof typeof D

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; tx: (v?: L10n) => string }
const I18n = createContext<Ctx>(null!)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('tmv-lang') as Lang) || 'fr')
  useEffect(() => {
    localStorage.setItem('tmv-lang', lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  const t = (k: Key) => (D[k] as L10n)[lang] ?? D[k].fr
  const tx = (v?: L10n) => (v ? (v[lang] ?? v.fr) : '')
  return <I18n.Provider value={{ lang, setLang, t, tx }}>{children}</I18n.Provider>
}

export const useI18n = () => useContext(I18n)
