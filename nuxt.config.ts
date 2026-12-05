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
    serverAssets: [{ baseName: 'content', dir: fileURLToPath(new URL('./content', import.meta.url)) }]
  },

  css: ['~/assets/css/main.css'],

  // @nuxtjs/seo regroupe : sitemap, robots, schema-org, og-image et seo-utils.
  // -> canonical + og:url générés automatiquement sur chaque page (site.url + route),
  //    robots.txt généré à partir de public/_robots.txt avec la ligne Sitemap.
  modules: ['@nuxt/image', '@nuxtjs/seo'],

  site: {
    url: site.url,
    name: site.name,
    description: site.description,
    defaultLocale: 'fr'
  },

  sitemap: {
    autoLastmod: true,
    // Visibility is published at runtime; do not serve a stale sitemap.
    cacheMaxAgeSeconds: 0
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
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Arimo:wght@400;500;600;700&family=Montserrat:wght@400;500;600&family=Red+Hat+Display:wght@400;500;600;700&display=swap'
        },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg?v=2' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ]
    }
  }
})
