<script setup lang="ts">
import { navLinks } from '~/data/site'

const route = useRoute()
const scrolled = ref(false)
const open = ref(false)

const onScroll = () => {
  scrolled.value = window.scrollY > 40
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.body.style.overflow = ''
})

watch(() => route.fullPath, () => {
  open.value = false
})

watch(open, (value) => {
  if (import.meta.client) document.body.style.overflow = value ? 'hidden' : ''
})

const closeMenu = () => { open.value = false }

const basePath = computed(() => stripLang(route.path))
const isActive = (to: string) => to === '/' ? basePath.value === '/' : basePath.value === to || basePath.value.startsWith(to + '/')
const { data: studioVisibility } = useStudioContent()
const visibleLinks = computed(() => navLinks.filter(link => !studioVisibility.value?.hiddenPages?.includes(link.to)))
</script>

<template>
  <header @keydown.esc="closeMenu" class="header" :class="{ 'is-scrolled': scrolled || open, 'is-open': open }">
    <div class="header__inner container">
      <NuxtLink to="/" class="logo" aria-label="Accueil NINO ARANGIO" @click="closeMenu">
        <img src="/images/logo-nino-navigation.svg" alt="NINO ARANGIO – DJ &amp; producteur" width="220" height="75" class="logo__image" fetchpriority="low" decoding="async">
      </NuxtLink>

      <nav class="nav" aria-label="Navigation principale">
        <NuxtLink
          v-for="link in visibleLinks"
          :key="link.to"
          :to="link.to"
          class="nav__link"
          :class="{ 'is-active': isActive(link.to) }"
          :aria-current="isActive(link.to) ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <LayoutLangSwitch variant="header" />

      <NuxtLink v-if="!studioVisibility?.hiddenPages?.includes('/reserver')" to="/reserver" class="header-contact" :class="{ 'is-active': isActive('/reserver') }" :aria-current="isActive('/reserver') ? 'page' : undefined"><span class="header-contact-label">CONTACTER</span></NuxtLink>

      <button
        class="burger"
        type="button"
        :aria-expanded="open"
        aria-controls="menu-mobile"
        :aria-label="open ? 'Fermer le menu' : 'Ouvrir le menu'"
        @click="open = !open"
      >
        <span /><span /><span />
      </button>
    </div>

    <Transition name="menu">
      <div v-if="open" id="menu-mobile" class="menu">
        <nav class="menu__nav" aria-label="Navigation mobile">
          <NuxtLink
            v-for="(link, i) in visibleLinks"
            :key="link.to"
            :to="link.to"
            class="menu__link display"
            :aria-current="isActive(link.to) ? 'page' : undefined"
            @click="closeMenu"
            :style="{ '--i': i }"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>
        <NuxtLink v-if="!studioVisibility?.hiddenPages?.includes('/reserver')" to="/reserver" class="btn menu__cta" :class="{ 'is-active': isActive('/reserver') }" :aria-current="isActive('/reserver') ? 'page' : undefined" @click="closeMenu">
          Contacter
          <UiArrowIcon />
        </NuxtLink>
        <LayoutLangSwitch variant="menu" />
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  transition: background 0.5s var(--ease), border-color 0.5s var(--ease), backdrop-filter 0.5s;
  border-bottom: 1px solid transparent;
}

.header.is-scrolled {
  background: rgba(0, 0, 0, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom-color: var(--line-soft);
}

.header__inner {
  height: 88px;
  display: flex;
  align-items: center;
  gap: clamp(16px, 2.5vw, 32px);
}

.logo {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  min-height: 44px;
}
.logo__image {
  display: block;
  width: 150px;
  height: auto;
  aspect-ratio: 220 / 75;
  object-fit: contain;
}

.nav {
  display: flex;
  gap: clamp(12px, 1.7vw, 26px);
  margin-left: auto;
}

.nav__link {
  position: relative;
  font-size: 0.7rem;
  font-weight: 400;
  letter-spacing: 0.12em;
  font-family: var(--font-ui);
  text-transform: uppercase;
  color: var(--text);
  padding-block: 8px;
  transition: color 0.3s;
}

.nav__link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: var(--gold);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--ease);
}

.nav__link:hover,
.nav__link.is-active {
  color: var(--gold-light);
}

.nav__link:hover::after,
.nav__link.is-active::after {
  transform: scaleX(1);
}

.header-contact {
  min-height: 42px;
  padding: 10px 24px;
}

.burger {
  display: none;
  margin-left: auto;
  width: 44px;
  height: 44px;
  background: none;
  border: 0;
  padding: 10px 8px;
  flex-direction: column;
  justify-content: space-between;
}

.burger span {
  display: block;
  height: 1px;
  background: var(--cream);
  transition: transform 0.4s var(--ease), opacity 0.3s;
}

.burger[aria-expanded='true'] span:nth-child(1) {
  transform: translateY(11px) rotate(45deg);
}

.burger[aria-expanded='true'] span:nth-child(2) {
  opacity: 0;
}

.burger[aria-expanded='true'] span:nth-child(3) {
  transform: translateY(-11px) rotate(-45deg);
}

.header.is-open {
  background: #000000;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.menu {
  position: fixed;
  inset: 88px 0 0;
  background: #000000;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 28px;
  padding: 32px var(--gutter) max(32px, env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
}

.menu__nav {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.menu__link {
  font-size: clamp(1.65rem, 6vw, 2.1rem);
  line-height: 1.25;
  padding: 14px 0;
  border-bottom: 1px solid var(--line-soft);
  opacity: 0;
  transform: translateY(8px);
  animation: menu-in 0.45s var(--ease) forwards;
  animation-delay: calc(var(--i) * 45ms);
}

.menu__link[aria-current='page'] {
  color: var(--gold-light);
}

.menu__cta {
  align-self: flex-start;
  max-width: 100%;
  min-height: 48px;
  padding: 12px 18px;
  font-size: 0.7rem;
  letter-spacing: 0.15em;
}

@media (prefers-reduced-motion: reduce) {
  .menu__link { animation: none; opacity: 1; transform: none; }
  .menu-enter-active, .menu-leave-active { transition: none; }
}

@keyframes menu-in {
  to {
    opacity: 1;
    transform: none;
  }
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.4s var(--ease);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

@media (max-width: 1080px) {
  .logo__image { width: 125px; }
  .nav,
  .header-contact {
    display: none;
  }

  .burger {
    display: flex;
  }

  .header__inner {
    height: 76px;
  }

  .menu {
    inset: 76px 0 0;
    height: calc(100dvh - 76px);
    box-sizing: border-box;
  }
}
/* Navigation : aplat doré au survol et sur la page active. */
.nav__link { padding: 10px 12px; border-radius: 0; transition: background-color .25s, color .25s; }
.nav__link::after { display: none; }
.nav__link:hover, .nav__link:focus-visible, .nav__link.is-active,
.menu__link:hover, .menu__link:focus-visible, .menu__link[aria-current='page'],
.header-contact:hover, .header-contact:focus-visible, .header-contact.is-active,
.menu__cta:hover, .menu__cta:focus-visible, .menu__cta.is-active { background: #dbb87e; color: #111110; }
.menu__link { padding-inline: 12px; transition: background-color .25s, color .25s; }
.header-contact, .menu__cta { border-radius: 0; transition: background-color .25s, color .25s; }
/* Navigation mobile compacte, zones de clic conservées. */
@media(max-width:1080px){.menu{gap:16px;padding-top:18px;padding-bottom:max(20px,env(safe-area-inset-bottom))}.menu__link{font-size:clamp(1.05rem,3.7vw,1.35rem);line-height:1.25;min-height:44px;padding:10px 12px;display:flex;align-items:center;box-sizing:border-box}.menu__cta{min-height:44px;padding:9px 14px;font-size:.65rem;letter-spacing:.1em}.header-contact{min-height:44px;padding:8px 12px;font-size:.65rem;letter-spacing:.1em}.header.is-open .header-contact{display:none}}
/* Bouton d’en-tête : compact sur smartphone, sans changer la taille tactile. */
@media(max-width:760px){.header .header__inner .header-contact{font-size:10px!important;letter-spacing:.08em!important;padding:0 10px!important;min-width:0!important;width:auto!important;flex:0 0 auto!important;height:44px!important;min-height:44px!important;line-height:1!important;box-sizing:border-box!important}.header .header__inner{gap:10px}.header.is-open .header__inner .header-contact{display:none!important}}
@media(max-width:760px){.header .header__inner a.header-contact{border:0!important;background:transparent!important;padding:0!important;width:auto!important;min-width:0!important;max-width:105px!important;min-height:44px!important;height:44px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;color:var(--cream)!important}.header-contact-label{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--gold);padding:6px 9px;font-size:10px;line-height:1;letter-spacing:.06em;white-space:nowrap;min-height:28px}.header-contact.is-active .header-contact-label{color:#111;background:#dbb87e}.header.is-open .header__inner a.header-contact{display:none!important}}
/* Cadre unique porté par le libellé ; le lien extérieur reste sans bordure. */
.header .header__inner .header-contact{display:inline-flex;align-items:center;justify-content:center;flex:none;min-height:44px;border:0!important;outline:0;background:none!important;padding:0!important;box-shadow:none!important;color:var(--cream);font-family:var(--font-ui);font-size:.72rem;letter-spacing:.14em;text-transform:uppercase}.header-contact-label{display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--gold);padding:14px 32px;min-height:52px;line-height:1.2}.header-contact:hover .header-contact-label,.header-contact.is-active .header-contact-label{background:#dbb87e;color:#111}.header-contact:focus-visible{outline:1px solid var(--gold);outline-offset:3px}@media(max-width:1080px){.header-contact-label{padding:6px 9px;min-height:28px;font-size:10px;letter-spacing:.06em}.header .header__inner .header-contact{min-height:44px;max-width:none!important}.header.is-open .header__inner .header-contact{display:none!important}}
@media(max-width:760px){.header .header__inner .header-contact{margin-left:auto!important;margin-right:0!important;max-width:none!important;width:auto!important}.header .header-contact .header-contact-label{font-family:var(--font-ui);font-size:12px!important;letter-spacing:.07em!important;text-transform:uppercase!important;line-height:1.2!important;min-height:36px!important;padding:8px 13px!important;white-space:nowrap}.header .header__inner .burger{margin-left:0!important}.header.is-open .header__inner .burger{margin-left:auto!important}}
/* Position mobile explicite : espace flexible à gauche, actions groupées à droite. */
@media(max-width:1080px){.header .header__inner.container{display:grid!important;grid-template-columns:minmax(0,1fr) auto auto!important;align-items:center!important;justify-content:stretch!important;column-gap:10px!important;width:100%!important;max-width:none!important;box-sizing:border-box!important}.header .header__inner>.logo{grid-column:1;justify-self:start;min-width:0}.header .header__inner>.nav{display:none!important}.header .header__inner>a.header-contact{grid-column:2;justify-self:end;margin:0!important}.header .header__inner>.burger{grid-column:3;justify-self:end;margin:0!important}.header.is-open .header__inner>.burger{grid-column:3}}
</style>
