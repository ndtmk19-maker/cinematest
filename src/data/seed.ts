import type { CinemaEvent, Hall, Movie, Showtime, Snack, TicketCategory } from './types'

export const SRC = {
  site: 'https://www.tmvcinemas.com/',
  fb: 'https://www.facebook.com/TmvCinemasGardencity',
  ig: 'https://www.instagram.com/tmv_cinemas/',
  tiktok: 'https://www.tiktok.com/@tmv.cinemas',
  maps: 'https://www.google.com/maps/search/?api=1&query=TMV+Garden+City+Alger',
  mapsEmbed: 'https://www.google.com/maps?q=TMV+Cinemas+Garden+City+Alger&output=embed',
  wiki: (t: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(t)}`,
}

/** Facts quoted from the official site (tmvcinemas.com), retrieved during research. */
export const CINEMA = {
  name: 'TMV Cinemas',
  venue: 'Garden City',
  location: { fr: 'Dernier étage du centre commercial Garden City, Alger', en: 'Top floor of Garden City shopping centre, Algiers', ar: 'الطابق الأخير، المركز التجاري غاردن سيتي، الجزائر العاصمة' },
  phone: '023 07 66 73',
  phoneIntl: '+21323076673',
  halls: 3,
  sound: 'Dolby 7.1',
  projection: 'Laser 2K',
  officialQuote:
    "Situé au dernier étage du centre commercial Garden City, TMV Cinemas est le premier complexe cinématographique de la capitale. Les spectateurs et familles pourront profiter de 3 salles équipées aux normes internationales et des dernières innovations en matière de son (Dolby 7.1) et d’image (technologie de projection laser, qualité d’image 2K, ainsi que d’un confort d’assise exceptionnel ergonomique réalisé sur mesure.",
  socialStats: { tiktokFollowers: 6989 },
}

export const PROGRAM_META = {
  label: 'Programme du lundi 14 au jeudi 17 décembre 2026',
  from: '2026-12-14',
  to: '2026-12-17',
  source: SRC.fb,
  sourceLabel: 'Publications « TMV GARDEN CITY » — page Facebook officielle',
  images: ['/tmv/program-14-dec.jpg', '/tmv/program-15-dec.jpg', '/tmv/program-16-dec.jpg', '/tmv/program-17-dec.jpg'],
  price: 900,
}

const W = SRC.wiki

export const MOVIES: Movie[] = [
  {
    id: 'hunger-games', poster: '/posters/hunger-games.jpg', title: 'Hunger Games : Lever de soleil sur la moisson', originalTitle: 'The Hunger Games: Sunrise on the Reaping', status: 'now', verified: true,
    synopsis: {
      fr: "Vingt-quatre ans avant Katniss, le jeune Haymitch Abernathy est tiré au sort pour les 50es Hunger Games — une édition « Expiation » au double de tributs. Le prequel qui révèle comment le mentor désabusé est né.",
      en: 'Twenty-four years before Katniss, a young Haymitch Abernathy is reaped for the 50th Hunger Games — a Quarter Quell with twice the tributes. The prequel that reveals how the jaded mentor was made.',
      ar: 'قبل كاتنيس بأربعة وعشرين عامًا، يُختار الشاب هايمتش أبرناثي للمشاركة في الدورة الخمسين من ألعاب الجوع بضعف عدد المتسابقين.',
    },
    director: 'Francis Lawrence', cast: ['Joseph Zada', 'Whitney Peak', 'Jesse Plemons', 'Elle Fanning', 'Ralph Fiennes'],
    genres: ['Science-fiction', 'Action'], runtime: 158, release: '2026-11-20', country: 'États-Unis', trailer: 'rLPSbyHHTFc',
    palette: { bg: '#140b06', accent: '#ff8a1f', glow: '#ffb35c' }, mood: 'epic', sources: [W('The Hunger Games: Sunrise on the Reaping')],
  },
  {
    id: 'godzilla-minus-zero', poster: '/posters/godzilla-minus-zero.jpg', title: 'Godzilla Minus Zero', originalTitle: 'ゴジラ-0.0', status: 'now', verified: true,
    synopsis: {
      fr: "Takashi Yamazaki prolonge Godzilla Minus One : Shikishima et Noriko affrontent à nouveau le monstre dans un Japon d’après-guerre qui se reconstruit à peine.",
      en: "Takashi Yamazaki's sequel to Godzilla Minus One: Shikishima and Noriko face the monster again in a post-war Japan barely rebuilt.",
      ar: 'تكملة فيلم غودزيلا ماينس وان للمخرج تاكاشي يامازاكي: شيكيشيما ونوريكو في مواجهة جديدة مع الوحش.',
    },
    director: 'Takashi Yamazaki', cast: ['Ryunosuke Kamiki', 'Minami Hamabe', 'Sakura Ando', 'Hidetaka Yoshioka'],
    genres: ['Kaiju', 'Action'], runtime: 135, release: '2026-11-03', country: 'Japon', trailer: 'Pu0pH5BuCPM',
    palette: { bg: '#04080c', accent: '#4fc3ff', glow: '#9fe3ff' }, mood: 'scifi', sources: [W('Godzilla Minus Zero')],
  },
  {
    id: 'wildwood', poster: '/posters/wildwood.jpg', title: 'Wildwood : La Prophétie de la forêt', originalTitle: 'Wildwood', status: 'now', verified: true,
    synopsis: {
      fr: "Pour retrouver son petit frère enlevé, Prue s’aventure avec Curtis dans le Bois Sauvage, une forêt interdite peuplée d’animaux parlants. Le nouveau chef-d’œuvre en stop-motion du studio Laika.",
      en: 'To find her kidnapped baby brother, Prue ventures with Curtis into the Impassable Wilderness, a forbidden forest of talking animals. Laika’s new stop-motion epic.',
      ar: 'تنطلق برو مع كيرتس إلى غابة محرّمة تسكنها حيوانات ناطقة بحثًا عن أخيها الصغير. ملحمة جديدة من استوديو لايكا.',
    },
    director: 'Travis Knight', cast: ['Peyton Elizabeth Lee', 'Jacob Tremblay', 'Carey Mulligan', 'Mahershala Ali', 'Angela Bassett'],
    genres: ['Animation', 'Fantastique'], runtime: 132, release: '2026-10-23', country: 'États-Unis', trailer: 'dtr5JL1zkiM',
    palette: { bg: '#07100a', accent: '#c8e06b', glow: '#e9f5b0' }, mood: 'family', sources: [W('Wildwood (film)')],
  },
  {
    id: 'clayface', poster: '/posters/clayface.jpg', title: 'Clayface', status: 'now', verified: true,
    synopsis: {
      fr: "Défiguré par un mafieux, l’acteur montant Matt Hagen se tourne vers une scientifique pour retrouver son visage — mais le traitement le transforme en créature métamorphe. Body horror dans l’univers DC.",
      en: 'Disfigured by a mobster, rising actor Matt Hagen turns to a scientist to restore his face — but the procedure turns him into a shapeshifting creature. DC body horror.',
      ar: 'بعد أن شوّهه زعيم عصابة، يلجأ الممثل مات هاغن إلى عالمة لاستعادة وجهه، لكن العلاج يحوّله إلى مخلوق متحوّل.',
    },
    director: 'James Watkins', cast: ['Tom Rhys Harries', 'Naomi Ackie', 'David Dencik', 'Max Minghella', 'Eddie Marsan'],
    genres: ['Horreur', 'Super-héros'], runtime: 108, release: '2026-10-23', country: 'États-Unis', trailer: 'OGO4Mqvo3jI',
    palette: { bg: '#0d0805', accent: '#c4863c', glow: '#e7b878' }, mood: 'horror', sources: [W('Clayface (film)')],
  },
  {
    id: 'hope', poster: '/posters/hope.jpg', title: 'Hope', originalTitle: '호프', status: 'now', verified: true,
    synopsis: {
      fr: "Un chef de police de village et sa jeune recrue défendent leur communauté contre une mystérieuse créature, pendant qu’une partie de chasse devient la proie dans les montagnes. Par Na Hong-jin (The Strangers).",
      en: 'A village police chief and his rookie deputy defend their community from a mysterious creature, while a hunting party becomes the hunted in the mountains. From Na Hong-jin (The Wailing).',
      ar: 'رئيس شرطة قرية ومساعده المبتدئ يدافعان عن مجتمعهما ضد مخلوق غامض. من إخراج نا هونغ جين.',
    },
    director: 'Na Hong-jin', cast: ['Hwang Jung-min', 'Zo In-sung', 'Jung Ho-yeon', 'Alicia Vikander', 'Michael Fassbender'],
    genres: ['Science-fiction', 'Thriller'], release: '2026-07-15', country: 'Corée du Sud', trailer: 'mYRc2Gl7geY',
    palette: { bg: '#060807', accent: '#e8e2d0', glow: '#ffffff' }, mood: 'thriller', sources: [W('Hope (2026 film)')],
  },
  {
    id: 'chat-chapeaute', poster: '/posters/chat-chapeaute.jpg', title: 'Le Chat chapeauté', originalTitle: 'The Cat in the Hat', status: 'now', verified: true,
    synopsis: {
      fr: "Le célèbre chat du Dr. Seuss débarque, chapeau rayé sur la tête, pour semer un chaos joyeux. Nouvelle adaptation animée par Warner Bros. Pictures Animation.",
      en: "Dr. Seuss's famous cat arrives, striped hat and all, to unleash joyful chaos. A new animated adaptation from Warner Bros. Pictures Animation.",
      ar: 'القط الشهير ذو القبعة المخططة يصل لينشر فوضى مرحة. اقتباس جديد بالرسوم المتحركة.',
    },
    director: 'Erica Rivinoja, Alessandro Carloni', cast: ['Bill Hader', 'Quinta Brunson', 'Xochitl Gomez', 'Bowen Yang'],
    genres: ['Animation', 'Comédie'], runtime: 107, release: '2026-11-06', country: 'États-Unis', trailer: 'M-tUqroTdQc',
    palette: { bg: '#0a0610', accent: '#ff3b3b', glow: '#ffe1e1' }, mood: 'family', sources: [W('The Cat in the Hat (2026 film)')],
  },
  {
    id: 'violent-night-2', poster: '/posters/violent-night-2.jpg', title: 'Violent Night 2', status: 'now', verified: true,
    synopsis: {
      fr: "Inscrit sur la liste des vilains pour avoir oublié le sens de Noël, le Père Noël se réfugie dans un centre commercial et mène le personnel contre un puissant caïd.",
      en: 'Put on the Naughty List for forgetting the meaning of Christmas, Santa takes refuge in a mall and leads the staff against a powerful crime boss.',
      ar: 'بابا نويل يلجأ إلى مركز تجاري ويقود موظفيه ضد زعيم عصابة نافذ.',
    },
    director: 'Tommy Wirkola', cast: ['David Harbour', 'Kristen Bell', 'Jared Harris', 'Daniela Melchior'],
    genres: ['Action', 'Comédie'], runtime: 110, release: '2026-12-04', country: 'États-Unis', trailer: 'FmM2giDwLAE',
    palette: { bg: '#100406', accent: '#ff2a3d', glow: '#ff9aa4' }, mood: 'horror', sources: [W('Violent Night 2')],
  },
  {
    id: 'wild-horse-nine', poster: '/posters/wild-horse-nine.jpg', title: 'Wild Horse Nine', status: 'now', verified: true,
    synopsis: {
      fr: "1973 : deux agents de la CIA partent en vacances sur l’île de Pâques et se débattent avec leur passé trouble. Comédie noire de Martin McDonagh — Coupe Volpi pour John Malkovich à Venise.",
      en: '1973: two CIA officers vacation on Easter Island and wrestle with their dark pasts. A Martin McDonagh black comedy — Volpi Cup for John Malkovich at Venice.',
      ar: 'عام 1973، عميلان في المخابرات الأمريكية يقضيان عطلة في جزيرة القيامة ويصارعان ماضيهما.',
    },
    director: 'Martin McDonagh', cast: ['John Malkovich', 'Sam Rockwell', 'Steve Buscemi', 'Parker Posey', 'Tom Waits'],
    genres: ['Comédie noire', 'Thriller'], runtime: 117, release: '2026-11-06', country: 'Royaume-Uni / États-Unis / Chili', trailer: 'Haw_sznA5aQ',
    palette: { bg: '#0b0907', accent: '#e9c46a', glow: '#fff1c9' }, mood: 'drama', sources: [W('Wild Horse Nine')],
  },
  {
    id: 'beau-pere', poster: '/posters/beau-pere.jpg', title: 'Mon beau-père, ma belle-fille et moi', originalTitle: 'Focker In-Law', status: 'now', verified: true,
    synopsis: {
      fr: "Quatrième chapitre de la saga Mon beau-père et moi : Jack Byrnes et Greg Focker reprennent leur guerre familiale, cette fois avec une nouvelle génération.",
      en: 'The fourth Meet the Parents chapter: Jack Byrnes and Greg Focker resume their family war — now with a new generation.',
      ar: 'الفصل الرابع من سلسلة "تعرّف على الأهل": حرب عائلية جديدة بين جاك وغريغ.',
    },
    director: 'John Hamburg', cast: ['Robert De Niro', 'Ben Stiller', 'Owen Wilson', 'Ariana Grande', 'Teri Polo'],
    genres: ['Comédie'], runtime: 105, release: '2026-11-25', country: 'États-Unis', trailer: 'vyISuWUWcFs',
    palette: { bg: '#0a0809', accent: '#f4a6b7', glow: '#ffe3ea' }, mood: 'comedy', sources: [W('Focker In-Law')],
  },
  {
    id: 'billie', poster: '/posters/billie.jpg', title: 'Billie, à la croisée des mondes', originalTitle: "Disney's Hexed", status: 'now', verified: true,
    synopsis: {
      fr: "Billie, une adolescente de banlieue, découvre des pouvoirs magiques qui l’entraînent jusqu’à Hexe, un monde de sorcières. Le nouveau long métrage Walt Disney Animation Studios.",
      en: 'Billie, a suburban teenager, discovers magical powers that take her to Hexe, a world of witches. The new Walt Disney Animation Studios feature.',
      ar: 'بيلي مراهقة تكتشف قوى سحرية تأخذها إلى عالم الساحرات. فيلم ديزني الجديد.',
    },
    director: 'Jason Hand, Fawn Veerasunthorn', cast: ['Hailee Steinfeld', 'Rashida Jones', 'Jodie Foster', 'Walton Goggins'],
    genres: ['Animation', 'Fantastique'], runtime: 103, release: '2026-11-25', country: 'États-Unis', trailer: 'KXO21xZdUaM',
    palette: { bg: '#07061a', accent: '#8f7bff', glow: '#d7cfff' }, mood: 'family', sources: [W('Hexed (2026 film)')],
  },
  // Titles read from TMV's program whose enrichment could not be verified yet — kept honest, pending admin review.
  { id: 'fille-nuages', title: 'La Fille des nuages', status: 'now', verified: false, genres: ['À confirmer'], palette: { bg: '#080a12', accent: '#a9c7ff', glow: '#e6efff' }, mood: 'family', sources: ['https://www.themoviedb.org/movie/762042'] },
  { id: 'spy-eyes', title: 'Spy Eyes', status: 'now', verified: false, genres: ['À confirmer'], palette: { bg: '#0c0606', accent: '#ff3030', glow: '#ffb0b0' }, mood: 'thriller', sources: [] },
  {
    id: 'comment-braquer', poster: '/posters/comment-braquer.jpg', title: 'Comment braquer une banque', originalTitle: 'How To Rob A Bank', status: 'now', verified: true,
    synopsis: {
      fr: "Une équipe de braqueurs filme ses hold-up en direct et devient virale. Mais sa célébrité attire l’attention d’un agent du FBI et d’une ingénieure informatique bien décidés à l’arrêter.",
      en: 'A crew of bank robbers livestreams its heists and goes viral — drawing the attention of an FBI agent and a computer engineer determined to stop them.',
      ar: 'عصابة لصوص تبث عمليات السطو مباشرة وتشتهر، فتجذب انتباه عميل في مكتب التحقيقات الفيدرالي ومهندسة معلوماتية.',
    },
    director: 'David Leitch', cast: ['Nicholas Hoult', 'Pete Davidson', 'Zoë Kravitz'], genres: ['Action', 'Thriller'], runtime: 121, release: '2026-11-11', country: 'États-Unis', trailer: 'ORxw68y3lyw',
    palette: { bg: '#050c06', accent: '#4cff6a', glow: '#c9ffd2' }, mood: 'comedy', sources: ['https://www.allocine.fr/film/fichefilm_gen_cfilm=1000020289.html'],
  },
  {
    id: 'scrooge', poster: '/posters/scrooge.jpg', title: 'Scrooge', originalTitle: 'Ebenezer', status: 'now', verified: true,
    synopsis: {
      fr: "Il a une nuit pour tout changer : pour réécrire son futur, Ebenezer Scrooge va revivre son passé. Le conte de Dickens revisité par Ti West, avec Johnny Depp.",
      en: 'One night to change everything: to rewrite his future, Ebenezer Scrooge must relive his past. Dickens revisited by Ti West, starring Johnny Depp.',
      ar: 'ليلة واحدة لتغيير كل شيء: سكروج يعيش ماضيه من جديد ليغيّر مستقبله. من إخراج تاي ويست وبطولة جوني ديب.',
    },
    director: 'Ti West', cast: ['Johnny Depp', 'Rupert Grint', 'Daisy Ridley'], genres: ['Fantastique', 'Drame'], runtime: 116, release: '2026-11-11', country: 'États-Unis', trailer: 'Vqj6wsUoXP8',
    palette: { bg: '#090b10', accent: '#e6c27a', glow: '#fff3d6' }, mood: 'drama', sources: ['https://www.allocine.fr/film/fichefilm_gen_cfilm=1000034007.html'],
  },
  {
    id: 'mocky', poster: '/posters/mocky.jpg', title: 'Mochy', originalTitle: 'Yugly', status: 'now', verified: true,
    synopsis: {
      fr: "Mochy est un jeune chien au grand cœur… au physique pas facile. Il rêve de participer au concours du plus beau chien et va tout faire pour réaliser ce projet fou.",
      en: 'Mochy is a big-hearted pup with an unusual look. He dreams of entering the most-beautiful-dog contest — and will do anything to get there.',
      ar: 'موشي جرو طيب القلب بمظهر غير مألوف، يحلم بالمشاركة في مسابقة أجمل كلب.',
    },
    director: 'Jérémie Degruson', genres: ['Animation'], runtime: 85, release: '2026-10-14', country: 'France / Belgique', trailer: 'uvnTDb5yn1k',
    palette: { bg: '#120804', accent: '#ff7a2a', glow: '#ffd2b0' }, mood: 'family', sources: ['https://www.allocine.fr/film/fichefilm_gen_cfilm=1000013643.html'],
  },
  { id: 'film-arabe', title: 'Film en langue arabe (titre à confirmer)', status: 'now', verified: false, genres: ['À confirmer'], palette: { bg: '#0a0614', accent: '#d7c3ff', glow: '#f2eaff' }, mood: 'drama', sources: [] },
  {
    id: 'ninho', title: 'Ninho : Le prix à payer', status: 'event', verified: true,
    synopsis: {
      fr: "Le documentaire retrace le parcours de Ninho, figure incontournable du rap français, après dix ans de carrière. Derrière le succès, une question essentielle : continuer ou tout arrêter ?",
      en: 'The documentary traces the journey of Ninho, a cornerstone of French rap, after ten years at the top. Behind the success, one question: carry on, or stop it all?',
      ar: 'وثائقي يروي مسيرة نينهو، أحد أبرز وجوه الراب الفرنسي، بعد عشر سنوات في القمة.',
    },
    director: 'Yanis Tiliouine', genres: ['Documentaire', 'Musique'], trailer: 'rwmC80TVN50',
    palette: { bg: '#04100a', accent: '#29d17a', glow: '#b8ffd9' }, mood: 'music', sources: [SRC.fb],
  },
]

export const HALLS: Hall[] = [
  { id: 'salle-1', name: 'Salle 1', rows: 11, cols: 18, aisles: [4, 14], premiumRows: [6, 7, 8], accessible: ['K1', 'K2', 'K17', 'K18'], illustrative: true },
  { id: 'salle-2', name: 'Salle 2', rows: 9, cols: 16, aisles: [4, 12], premiumRows: [5, 6], accessible: ['I1', 'I16'], illustrative: true },
  { id: 'salle-3', name: 'Salle 3', rows: 8, cols: 14, aisles: [7], premiumRows: [4, 5], accessible: ['H1', 'H14'], illustrative: true },
]

export const TICKET_CATEGORIES: TicketCategory[] = [
  { id: 'plein', label: { fr: 'Tarif unique', en: 'Standard', ar: 'سعر موحد' }, price: 900, verified: true },
]

export const SNACKS: Snack[] = [
  { id: 'popcorn-sale', name: { fr: 'Popcorn salé', en: 'Salted popcorn', ar: 'فشار مالح' }, kind: 'popcorn', price: 400, available: true, demo: true, sizes: ['M', 'L'] },
  { id: 'popcorn-caramel', name: { fr: 'Popcorn caramel', en: 'Caramel popcorn', ar: 'فشار بالكراميل' }, kind: 'popcorn', price: 500, available: true, demo: true, sizes: ['M', 'L'] },
  { id: 'soda', name: { fr: 'Boisson gazeuse', en: 'Soft drink', ar: 'مشروب غازي' }, kind: 'drink', price: 250, available: true, demo: true, sizes: ['33cl', '50cl'] },
  { id: 'eau', name: { fr: 'Eau minérale', en: 'Mineral water', ar: 'ماء معدني' }, kind: 'drink', price: 100, available: true, demo: true },
  { id: 'nachos', name: { fr: 'Nachos & sauce', en: 'Nachos & dip', ar: 'ناتشوز' }, kind: 'snack', price: 450, available: true, demo: true },
  { id: 'combo-duo', name: { fr: 'Combo Duo — 1 grand popcorn + 2 boissons', en: 'Duo combo — large popcorn + 2 drinks', ar: 'كومبو ثنائي' }, kind: 'combo', price: 900, available: true, demo: true },
]

export const EVENTS: CinemaEvent[] = [
  {
    id: 'ninho-avant-premiere', kind: 'premiere', status: 'past', date: '2026-12-11',
    title: { fr: 'Ninho : Le prix à payer — projection spéciale', en: 'Ninho: The Price to Pay — special screening', ar: 'عرض خاص: نينهو' },
    body: {
      fr: "Ce vendredi, TMV Cinemas a accueilli une projection spéciale du documentaire « Ninho », en présence de nombreux fans de l’artiste, du réalisateur Yanis Tiliouine ainsi que des membres de l’équipe de production. À l’issue de la projection, le réalisateur a échangé avec le public autour des coulisses du film.",
      en: 'This Friday, TMV Cinemas hosted a special screening of the documentary “Ninho”, attended by many fans, director Yanis Tiliouine and members of the production team, followed by a Q&A on the making of the film.',
      ar: 'استضافت سينما TMV عرضًا خاصًا للفيلم الوثائقي «نينهو» بحضور المخرج يانيس تيليوين وفريق الإنتاج، تلاه نقاش مع الجمهور.',
    },
    image: '/tmv/entrance-ninho.jpg', gallery: ['/tmv/entrance-ninho.jpg'], source: SRC.fb, trailer: 'rwmC80TVN50',
  },
  {
    id: 'bataille-alger-60', kind: 'classic', status: 'poll',
    title: { fr: 'La Bataille d’Alger — 60 ans (1966–2026)', en: 'The Battle of Algiers — 60th anniversary', ar: 'معركة الجزائر — الذكرى الستون' },
    body: {
      fr: "Après la célébration des 60 ans de « La Bataille d’Alger », l’une des œuvres majeures de l’histoire du cinéma mondial, TMV demande à son public : voulez-vous voir ce film légendaire sur grand écran ? Votez — la projection n’est pas encore programmée.",
      en: 'After celebrating 60 years of “The Battle of Algiers”, one of the major works of world cinema, TMV asks its audience: would you like to see this legendary film on the big screen? Vote — not yet scheduled.',
      ar: 'بعد الاحتفاء بالذكرى الستين لفيلم «معركة الجزائر»، أحد أهم الأعمال في تاريخ السينما العالمية — واش تحبّوا تشوفوا هذا الفيلم الأسطوري؟',
    },
    image: '/tmv/battle-of-algiers-60.jpg', gallery: ['/tmv/battle-of-algiers-60.jpg', '/tmv/battle-of-algiers-poster.jpg'], source: SRC.fb,
  },
  {
    id: 'dune-2-projection', kind: 'special', status: 'past', date: '2024-03-09',
    title: { fr: 'Dune : Deuxième partie — séances spéciales', en: 'Dune: Part Two — special screenings', ar: 'كثيب: الجزء الثاني — عروض خاصة' },
    body: {
      fr: "Archive : séances VOSTFR à 16h55 et 20h20, annoncées sur l’écran du hall TMV Garden City (900 DA, +12).",
      en: 'Archive: VOSTFR screenings at 4:55 pm and 8:20 pm, announced on the TMV Garden City lobby screen (900 DA, 12+).',
      ar: 'أرشيف: عروض بنسخة مترجمة على شاشة بهو TMV غاردن سيتي.',
    },
    image: '/tmv/lobby-screen-dune.jpg', gallery: ['/tmv/lobby-screen-dune.jpg'], source: SRC.fb,
  },
]

// Transcribed from the four official program images (14–17 Dec). Hall assignment is not published by TMV,
// so halls are distributed for the demo and flagged as indicative in the UI.
type Row = [string, string, ('VOSTFR' | 'VOSTAR')?]
const DAYS: Record<string, Row[]> = {
  '2026-12-14': [
    ['fille-nuages', '11:00'], ['hunger-games', '11:00', 'VOSTFR'], ['godzilla-minus-zero', '11:00', 'VOSTFR'], ['film-arabe', '13:05'], ['spy-eyes', '13:50'],
    ['chat-chapeaute', '14:10'], ['violent-night-2', '15:05'], ['beau-pere', '16:25'], ['wildwood', '16:30'], ['hunger-games', '16:45'], ['comment-braquer', '17:30'],
    ['scrooge', '19:10', 'VOSTFR'], ['film-arabe', '20:00'], ['hope', '21:35'], ['clayface', '22:00'], ['wild-horse-nine', '22:00'],
  ],
  '2026-12-15': [
    ['comment-braquer', '11:00'], ['billie', '11:00'], ['hunger-games', '11:00'], ['film-arabe', '13:15', 'VOSTAR'], ['beau-pere', '13:35', 'VOSTFR'], ['chat-chapeaute', '14:10'],
    ['wildwood', '15:15'], ['wild-horse-nine', '15:55'], ['godzilla-minus-zero', '16:35'], ['violent-night-2', '18:00'], ['chat-chapeaute', '18:25', 'VOSTFR'],
    ['film-arabe', '19:25', 'VOSTAR'], ['hunger-games', '20:30', 'VOSTFR'], ['hope', '20:45'], ['scrooge', '21:35'],
  ],
  '2026-12-16': [
    ['hope', '11:00'], ['mocky', '11:00'], ['scrooge', '11:00'], ['film-arabe', '13:00', 'VOSTAR'], ['hunger-games', '13:30', 'VOSTFR'], ['wildwood', '14:10'], ['beau-pere', '15:00'],
    ['chat-chapeaute', '16:45'], ['wild-horse-nine', '16:50'], ['clayface', '17:15'], ['film-arabe', '19:10', 'VOSTAR'], ['scrooge', '19:20'], ['spy-eyes', '19:35'],
    ['hunger-games', '21:15'], ['violent-night-2', '21:50', 'VOSTFR'], ['comment-braquer', '22:05'],
  ],
  '2026-12-17': [
    ['wild-horse-nine', '11:00', 'VOSTFR'], ['billie', '11:00'], ['clayface', '11:00'], ['film-arabe', '13:15', 'VOSTAR'], ['chat-chapeaute', '13:25'], ['godzilla-minus-zero', '14:10'],
    ['wildwood', '15:15'], ['hunger-games', '15:50', 'VOSTFR'], ['comment-braquer', '17:00'], ['chat-chapeaute', '19:00'], ['beau-pere', '19:35'], ['scrooge', '20:10', 'VOSTFR'],
    ['hunger-games', '21:25'], ['violent-night-2', '21:55'], ['film-arabe', '22:40', 'VOSTAR'],
  ],
}

export const SHOWTIMES: Showtime[] = Object.entries(DAYS).flatMap(([date, rows]) =>
  rows.map(([movieId, time, v], i) => ({
    id: `${date}-${time.replace(':', '')}-${movieId}`,
    movieId, date, time, version: v ?? 'NC', hallId: HALLS[i % 3].id, published: true,
  })),
)
