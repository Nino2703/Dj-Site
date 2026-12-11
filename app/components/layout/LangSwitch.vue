<script setup lang="ts">
// Sélecteur de langue : recharge la même page dans la langue choisie.
import { LANGS, LANG_LABELS, langOf, stripLang, withLang } from '~/utils/lang'

defineProps<{ variant?: 'header' | 'menu' | 'footer' }>()
const route = useRoute()
const current = computed(() => langOf(route.path))
const hrefFor = (l: typeof LANGS[number]) => withLang(stripLang(route.fullPath), l)
</script>

<template>
  <nav class="lang" :class="`lang--${variant || 'header'}`" aria-label="Choisir la langue">
    <a
      v-for="l in LANGS"
      :key="l"
      :href="hrefFor(l)"
      :hreflang="l"
      :lang="l"
      :title="LANG_LABELS[l]"
      :aria-current="l === current ? 'true' : undefined"
      :class="{ 'is-current': l === current }"
      data-lang-switch
      data-i18n-skip
    >{{ l.toUpperCase() }}</a>
  </nav>
</template>

<style scoped>
.lang { display: flex; align-items: center; gap: 2px; font-size: .66rem; letter-spacing: .12em; }
.lang a { padding: 8px 6px; color: var(--muted, #a6a29a); transition: color .2s; line-height: 1; }
.lang a:hover, .lang a:focus-visible { color: var(--gold-light, #dbb87e); }
.lang a.is-current { color: var(--gold, #c9a96a); }
.lang--header { margin-left: 4px; }
.lang--menu { font-size: .8rem; gap: 6px; margin-top: 8px; }
.lang--menu a { padding: 10px 8px; }
.lang--footer { gap: 0; }
.lang--footer a { padding: 4px 6px; }
@media (max-width: 1080px) { .lang--header { display: none; } }
</style>
