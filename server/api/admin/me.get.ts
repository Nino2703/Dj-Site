export default defineEventHandler((event) => {
  const authed = isAdmin(event)
  // L'intégration GitHub n'est indiquée qu'aux administrateurs connectés.
  return { authed, github: authed && githubEnabled() }
})
