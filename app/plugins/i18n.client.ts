// Traduction dans le navigateur des pages /en, /it, /es.
// Le serveur envoie déjà la page traduite ; ce module garde la traduction
// quand Vue met à jour la page (navigation, formulaire, agenda, menu…).
import { langOf, withLang, isTranslatablePath, type Lang } from '~/utils/lang'

const ATTRS = ['placeholder', 'aria-label', 'alt', 'title']

export default defineNuxtPlugin(async (nuxtApp) => {
  const lang: Lang = langOf(location.pathname)
  if (lang === 'fr' || location.pathname.startsWith('/admin')) return
  const { translateText } = await import('~/i18n/translate')

  const skip = (el: Element | null) => !!el?.closest('script,style,noscript,[data-i18n-skip],[contenteditable="true"]')

  const fixText = (node: Text) => {
    if (skip(node.parentElement)) return
    const t = translateText(node.data, lang)
    if (t !== null && t !== node.data) node.data = t
  }
  const fixAttrs = (el: Element) => {
    if (skip(el)) return
    for (const a of ATTRS) {
      const v = el.getAttribute(a)
      if (v) { const t = translateText(v, lang); if (t !== null && t !== v) el.setAttribute(a, t) }
    }
    if (el.tagName === 'A' && !el.hasAttribute('data-lang-switch')) {
      const h = el.getAttribute('href')
      if (h && isTranslatablePath(h)) el.setAttribute('href', withLang(h, lang))
    }
  }
  const walk = (root: Node) => {
    if (root.nodeType === 3) return fixText(root as Text)
    if (root.nodeType !== 1) return
    const el = root as Element
    fixAttrs(el)
    const w = document.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
    let n: Node | null
    while ((n = w.nextNode())) n.nodeType === 3 ? fixText(n as Text) : fixAttrs(n as Element)
  }
  const fixTitle = () => {
    const t = translateText(document.title, lang)
    if (t !== null && t !== document.title) document.title = t
    document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"]').forEach(m => {
      const v = m.getAttribute('content'); if (!v) return
      const tr = translateText(v, lang); if (tr !== null && tr !== v) m.setAttribute('content', tr)
    })
    if (document.documentElement.lang !== lang) document.documentElement.lang = lang
  }

  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'characterData') fixText(r.target as Text)
      else if (r.type === 'attributes') { if (r.target === document.documentElement) fixTitle(); else fixAttrs(r.target as Element) }
      else r.addedNodes.forEach(walk)
      if (r.target.nodeName === 'TITLE' || (r.target as Element).closest?.('head')) fixTitle()
    }
  })
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'href', 'lang', 'content'] })
  walk(document.body)
  fixTitle()

  // Les liens internes restent dans la langue choisie.
  const router = useRouter()
  router.beforeEach((to) => {
    if (langOf(to.path) === 'fr' && !to.path.startsWith('/admin')) return withLang(to.fullPath, lang)
  })
  nuxtApp.hook('page:finish', () => { walk(document.body); fixTitle() })
})
