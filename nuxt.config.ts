import { fileURLToPath } from 'node:url'
import { site } from './app/data/site'

export default defineNuxtConfig({
  compatibilityDate: '2026-05-26',

  devtools: {
    enabled: false
  },

  features: { inlineStyles: true },

  // Bundle Lucide with the SSR output to avoid CommonJS requiring Vue ESM.
  vite: { ssr: { noExternal: ['lucide-vue-next'] } },
  nitro: {
    externals: { inline: ['lucide-vue-next'] },
    // content/site-edits.json embarqué comme secours si GitHub est injoignable
    serverAssets: [{ baseName: 'content', dir: fileURLToPath(new URL('./content', import.meta.url)) }],
    // Fonctions serveur (formulaire, admin) exécutées en Europe (Paris) plutôt qu'aux États-Unis
    vercel: { functions: { regions: ['cdg1'] } }
  },

  css: ['~/assets/css/main.css'],

  // @nuxtjs/seo regroupe : sitemap, robots, schema-org, og-image et seo-utils.
  // -> canonical + og:url générés automatiquement sur chaque page (site.url + route),
  //    robots.txt généré à partir de public/_robots.txt avec la ligne Sitemap.
  modules: ['@nuxt/image', '@nuxtjs/seo', '@nuxt/fonts'],

  // Polices téléchargées au moment de la construction et servies par le site lui-même
  // (plus d'appel aux serveurs de Google chez les visiteurs). Mêmes graisses qu'avant.
  fonts: {
    defaults: { styles: ['normal'], subsets: ['latin', 'latin-ext'] },
    families: [
      { name: 'Arimo', provider: 'google', weights: [400, 500, 600, 700], global: true },
      { name: 'Montserrat', provider: 'google', weights: [400, 500, 600], global: true },
      { name: 'Red Hat Display', provider: 'google', weights: [400, 500, 600, 700], global: true }
    ]
  },

  site: {
    url: site.url,
    name: site.name,
    description: site.description,
    defaultLocale: 'fr'
  },

  sitemap: {
    autoLastmod: true,
    // Visibility is published at runtime; do not serve a stale sitemap.
    cacheMaxAgeSeconds: 0,
    // /contact est une simple redirection vers /reserver ou /agenda
    exclude: ['/contact', '/admin/**']
  },

  // On utilise notre propre image OG statique (public/og-image-v2.jpg).
  ogImage: {
    enabled: false
  },

  image: {
    quality: 82,
    format: ['webp']
  },

  // Variables d'environnement (voir .env.example) :
  // NUXT_SMTP_USER, NUXT_SMTP_PASS, NUXT_CONTACT_TO (+ NUXT_SMTP_HOST, NUXT_SMTP_PORT)
  runtimeConfig: {
    smtpHost: 'smtp.hostinger.com',
    smtpPort: '465',
    smtpUser: '',
    smtpPass: '',
    contactTo: '',
    contactFromName: 'Site Nino Arangio',
    // Éditeur visuel (/admin/editeur) — voir .env.example
    adminPassword: '',
    githubToken: '',
    githubRepo: '',
    githubBranch: 'main'
  },

  routeRules: {
    // En-têtes de sécurité appliqués à tout le site.
    // La politique CSP complète est d'abord en mode « Report-Only » (observation, rien n'est bloqué) ;
    // seules les règles sans risque d'affichage sont appliquées (cadres, base, objets, formulaires).
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
        'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; upgrade-insecure-requests",
        'Content-Security-Policy-Report-Only': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' blob:; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'"
      }
    },
    '/images/**': { headers: { 'cache-control': 'public, max-age=604800, stale-while-revalidate=86400' } },
    '/audio/**': { headers: { 'cache-control': 'public, max-age=604800' } },
    '/admin/**': { robots: false }
  },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'fr' },
      titleTemplate: `%s | ${site.name}`,
      meta: [
        { name: 'theme-color', content: '#0d0b09' },
        { property: 'og:image', content: `${site.url}/og-image-v2.jpg` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Nino Arangio — DJ et producteur' },
        { name: 'twitter:image', content: `${site.url}/og-image-v2.jpg` },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg?v=2' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ]
    }
  }
})
