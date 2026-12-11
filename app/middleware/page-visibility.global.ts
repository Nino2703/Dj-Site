export default defineNuxtRouteMiddleware(async (to) => {
  const base = stripLang(to.path)
  if (base === '/' || base.startsWith('/admin')) return
  const path = base.replace(/\/$/, '')
  if (!['/presentation','/prestations','/experience','/mixes','/agenda','/reserver','/contact'].some(p => path === p || path.startsWith(p + '/'))) return
  const { data } = await useStudioContent()
  if (data.value?.hiddenPages?.some(p => path === p || path.startsWith(p + '/'))) {
    return abortNavigation(createError({statusCode:404,statusMessage:'Page introuvable'}))
  }
})
