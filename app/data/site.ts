// ─────────────────────────────────────────────────────────────
//  Toutes les infos du DJ sont ici : nom, contact, photos, mixes, FAQ…
//  Remplacer les valeurs marquées « À COMPLÉTER » avant la mise en ligne.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'NINO ARANGIO',
  // À COMPLÉTER : nom de domaine définitif
  url: 'https://dj-site-rho.vercel.app',
  description:
    'NINO ARANGIO, DJ et producteur à Nantes et sur la côte Atlantique. DJ sets sur mesure pour établissements, mariages et événements professionnels, en France et en Italie.',
  tagline: 'DJ & producteur · Une culture musicale sans frontières',
  signature: 'NINO ARANGIO',
  legal: { name: 'Antonino Arangio', status: 'Entrepreneur individuel (EI)', siren: '984 850 610', siret: '984 850 610 00010', ape: '9329Z — Autres activités récréatives et de loisirs', address: '5 impasse Sainte-Marguerite, 44800 Saint-Herblain', startDate: '21 février 2024' },
  // À COMPLÉTER
    email: 'contact@ninoarangio.com',
  phone: '06 00 00 00 00',
  phoneHref: '+33600000000',
  zone: 'France & Sicile',
  instagram: 'https://www.instagram.com/ninoarangiodj/',
  soundcloud: 'https://soundcloud.com/nino-arangio',
  spotify: 'https://open.spotify.com/search/nino%20arangio',
  mixcloud: 'https://www.mixcloud.com/ninoarangiodj/',
  youtube: 'https://www.youtube.com/channel/UCqk5V1Y7k4E2_K4wbETOt3Q',
  appleMusic: 'https://music.apple.com/us/album/renaissance-extended-single/1807298509'
}

// Photos libres de droits (licence Unsplash : usage commercial autorisé, attribution non obligatoire).
// À remplacer par les vraies photos du DJ : les déposer dans public/images/ et mettre ici '/images/nom.webp'.
const u = (id: string) => `https://images.unsplash.com/${id}`

export const photos = {
  hero: { src: u('photo-1470225620780-dba8ba36b745'), alt: 'DJ aux platines dans la lumière d’une soirée' },
  portrait: { src: '/images/86b8e32a-f1f7-4f79-870a-205a33049219.png', alt: 'Portrait de NINO ARANGIO' },
  stage: { src: u('photo-1581417478175-a9ef18f210c2'), alt: 'Scène illuminée pendant une soirée' },
  club: { src: u('photo-1788344646661-faa200508f17'), alt: 'Foule qui danse en club sous les lumières' },
  ibiza: { src: u('photo-1602212356541-b9b31ea96a42'), alt: 'Silhouettes sur la plage au coucher du soleil' },
  private: { src: u('photo-1758810409996-583f3bad7d51'), alt: 'Couple qui danse lors d’une soirée privée' }
}

export const navLinks = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/presentation' },
  { label: 'Prestations', to: '/prestations' },
  { label: 'Suivre', to: '/experience' },
  { label: 'Écouter', to: '/mixes' },
  { label: 'Agenda', to: '/agenda' }
]

export const promises = [
  'Sets sur mesure, adaptés en direct au public',
  'Mariages, événements professionnels & clubs',
  'France & Sicile'
]

export const events = [
  {
    "icon": "disc",
    "photo": "club",
    "title": "Établissements",
    "heading": "Du premier verre aux derniers morceaux sur la piste.",
    "text": "Bars, restaurants, discothèques et beach clubs, chaque lieu a son public et son rythme. NINO ARANGIO adapte ses DJ sets à l’identité de l’établissement et au moment de la journée. Un mix en terrasse à l’heure de l’apéritif, une ambiance musicale qui accompagne le dîner ou un set club qui fait monter l’énergie sur la piste. Pour une date ponctuelle ou une programmation régulière, le set se construit avec vous, selon l’ambiance que vous souhaitez donner au lieu.",
    "cta": "Programmer un DJ set",
    "category": "etablissement"
  },
  {
    "icon": "sun",
    "photo": "stage",
    "title": "Événements professionnels",
    "heading": "Une ambiance musicale à l’image de votre événement.",
    "text": "Lancement de collection, inauguration, cocktail, afterwork ou soirée d’entreprise, NINO ARANGIO construit son set autour de votre univers et du déroulé de l’événement. La musique peut accompagner l’accueil et les échanges, marquer un moment fort comme la présentation d’une collection, puis prendre davantage de place au fil de la soirée. En amont, vous définissez ensemble les temps forts et l’énergie que vous voulez donner à chacun.",
    "cta": "Parler de votre événement",
    "category": "professionnel"
  },
  {
    "icon": "wine",
    "photo": "private",
    "title": "Événements privés",
    "heading": "Une soirée qui vous ressemble, jusque dans les morceaux.",
    "text": "Pour un mariage, un anniversaire ou une fête entre proches, NINO ARANGIO prépare son set avec vous. Vous échangez sur les styles que vous aimez, les morceaux qui comptent pour vous et les moments que vous souhaitez marquer. Du cocktail à l’ouverture de bal, jusqu’aux derniers titres sur la piste, NINO suit le rythme de la soirée et adapte sa sélection à l’énergie de vos invités.",
    "cta": "Vérifier la disponibilité de Nino",
    "category": "prive"
  }
]

export const steps = [
  {
    title: 'Premier échange',
    text: 'Vous me présentez votre soirée, votre lieu et vos envies. Je vérifie ma disponibilité à votre date.'
  },
  {
    title: 'Préparation',
    text: 'On cale ensemble l’ambiance : horaires, temps forts, styles musicaux, morceaux incontournables… et ceux à éviter.'
  },
  {
    title: 'Set sur mesure',
    text: 'Je prépare une sélection unique, pensée pour votre public, que j’adapte en direct à l’énergie de la piste.'
  },
  {
    title: 'Le soir J',
    text: 'Installation discrète, son soigné, énergie maîtrisée : vous n’avez plus qu’à profiter.'
  }
]

// Déposer les fichiers audio dans public/audio/ (mp3).
// Si un fichier est absent, le lecteur affiche « Extrait bientôt disponible ».
export const mixes = [
  { title: 'Renaissance', subtitle: 'House', duration: '4:03', src: '/audio/renaissance.mp3', cover: '', url: site.appleMusic },
  { title: 'Again (Extended Version)', subtitle: 'House', duration: '5:16', src: '/audio/again-extended-mix.mp3', cover: '', url: site.youtube },
  { title: 'Your Love (Original Mix)', subtitle: 'House', duration: '2:29', src: '/audio/your-love-original-mix.mp3', cover: '', url: site.youtube },
  { title: 'Read Your Mind (Extended)', subtitle: 'House', duration: '3:39', src: '/audio/read-your-mind-extended.mp3', cover: '', url: site.youtube },
  { title: 'Remedy (Extended Instrumental)', subtitle: 'House', duration: '5:17', src: '/audio/remedy-extended-instrumental.mp3', cover: '', url: site.youtube }
]

export const faq = [
  {
    q: 'Quels types de soirées faites-vous ?',
    a: 'Établissements (bars, restaurants, discothèques et beach clubs), événements professionnels, mariages, anniversaires et fêtes privées. Chaque set est construit pour le lieu et le public.'
  },
  {
    q: 'Vous déplacez-vous en dehors de la France ?',
    a: 'Oui, je me produis en France et en Sicile, selon la date et le lieu de votre événement.'
  },
  {
    q: 'Combien de temps à l’avance faut-il réserver ?',
    a: 'Le plus tôt possible pour les week-ends et la saison d’été. Pour une date proche, écrivez-moi quand même : je vous réponds avec mes disponibilités.'
  },
  {
    q: 'Peut-on choisir les musiques ?',
    a: 'Bien sûr. Vous me donnez l’ambiance voulue, vos incontournables et ce que vous ne voulez pas entendre ; je construis le set autour.'
  },
  {
    q: 'Comment se passe la réservation ?',
    a: 'Après un premier échange, je vous envoie un devis personnalisé. Votre date est bloquée à la signature du devis et au versement de l’acompte.'
  }
]

export const eventTypes = [
  'Club / discothèque',
  'Bar',
  'Restaurant',
  'Beach club / rooftop',
  'Soirée privée',
  'Anniversaire',
  "Événement d'entreprise",
  'Mariage',
  'Autre'
]
