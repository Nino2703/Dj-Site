// Charge content/site-edits.json et l'applique sur le site public.
// En mode aperçu (?edit=1 dans l'iframe de /admin/editeur), lance l'éditeur visuel.
import { applyAll, hasEditsFor, themeCss, type SiteEdits } from '~/utils/editor-apply'

export default defineNuxtPlugin(async (nuxtApp) => {
  const route = useRoute()
  const edits = useState<SiteEdits | null>('site-edits', () => null)
  const editMode = route.query.edit === '1'

  if (import.meta.server) {
    try {
      edits.value = await $fetch<SiteEdits>('/api/content')
    } catch {
      edits.value = null
    }
    const css = themeCss(edits.value?.theme)
    if (css) useHead({ style: [{ key: 'ed-theme', innerHTML: css }] })
    if (!editMode && !route.path.startsWith('/admin') && hasEditsFor(edits.value, stripLang(route.path))) {
      useHead({ htmlAttrs: { class: 'ed-pending' } })
    }
    return
  }

  if (editMode && window.parent !== window) {
    nuxtApp.hook('app:mounted', () => {
      setTimeout(async () => {
        const { startRuntime } = await import('~/utils/editor-runtime')
        startRuntime()
      }, 60)
    })
    return
  }

  const run = () => {
    try {
      if (!location.pathname.startsWith('/admin')) applyAll(edits.value, stripLang(location.pathname))
    } finally {
      document.documentElement.classList.remove('ed-pending')
    }
  }
  const later = () => { requestAnimationFrame(run); setTimeout(run, 500) }
  nuxtApp.hook('app:mounted', () => requestAnimationFrame(run))
  nuxtApp.hook('page:finish', later)
  nuxtApp.hook('page:transition:finish', later)
})
