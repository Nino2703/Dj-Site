<script setup lang="ts">
import { photos } from '~/data/site'
import { ArrowDown } from 'lucide-vue-next'
const props = defineProps<{ eyebrow: string; title: string; intro?: string; tagline?: string; image?: keyof typeof photos; scrollLabel?: string; scrollTarget?: string }>()
const route = useRoute()
const byPath: Record<string, keyof typeof photos> = {'/presentation':'portrait','/prestations':'private','/mixes':'hero','/agenda':'stage','/reserver':'ibiza','/mentions-legales':'stage','/politique-confidentialite':'stage'}
const imageKey = computed(() => props.image || byPath[stripLang(route.path)] || 'club')
const photo = computed(() => photos[imageKey.value])
</script>

<template>
  <header class="journal-hero page-hero">
    <div class="journal-hero__image" aria-hidden="true"><UiPhoto :src="photo.src" alt="" sizes="100vw" :widths="[480,800,1200,1600]" loading="eager" fetchpriority="high"/></div>
    <div class="container journal-intro">
      <span v-if="eyebrow" class="eyebrow journal-label">{{ eyebrow }}</span>
      <h1 class="display">{{ title }}<span v-if="!/[.!?]$/.test(title)">.</span></h1>
      <p v-if="tagline" class="journal-tagline">{{ tagline }}</p>
      <p v-if="intro" class="lead">{{ intro }}</p>
      <a v-if="scrollTarget && scrollLabel" :href="scrollTarget" class="journal-scroll">{{ scrollLabel }} <ArrowDown :size="17" :stroke-width="1.5"/></a>
    </div>
    <span v-if="imageKey !== 'portrait'" class="hero-credit">Visuel d’illustration</span>
  </header>
</template>

<style scoped>
.journal-hero{position:relative;isolation:isolate;min-height:clamp(380px,58svh,620px);display:flex;align-items:flex-end;overflow:hidden;background:#0c0b09;border-bottom:1px solid rgba(219,184,126,.25)}
.journal-hero__image{position:absolute;inset:0;z-index:-2}
.journal-hero__image :deep(picture){display:block;width:100%;height:100%}
.journal-hero__image :deep(img){width:100%;height:100%;object-fit:cover;object-position:65% 48%;filter:grayscale(1) sepia(.17) contrast(1.09) brightness(.87)}
.journal-hero::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(0,0,0,.94) 0%,rgba(0,0,0,.69) 38%,rgba(0,0,0,.12) 100%),linear-gradient(0deg,#0b0a09 0%,transparent 45%)}
.journal-intro{padding-top:120px;padding-bottom:clamp(32px,5vw,68px);display:grid;gap:12px;justify-items:start}
.journal-label{color:#dbb87e;font-size:.78rem;letter-spacing:.18em}
.journal-intro h1{font-size:clamp(2.65rem,6vw,5.1rem);line-height:1.04;font-weight:500;letter-spacing:-.04em;margin:0;color:#fff}
.journal-intro h1 span{color:#dbb87e}
.journal-tagline{font-family:var(--font-display);font-size:clamp(1.05rem,2vw,1.55rem);color:#e9dfd0;margin:0}
.journal-intro .lead{margin:0;color:#d0c8bc;max-width:45ch;font-size:1.05rem}
.journal-scroll{display:inline-flex;align-items:center;gap:12px;min-height:44px;color:#dbb87e;border-bottom:1px solid #dbb87e77;font-size:.83rem;margin-top:8px}
.hero-credit{position:absolute;right:14px;bottom:10px;font-size:.65rem;color:#c5bdb1}

@media(max-width:760px){
.journal-hero{min-height:370px}
.journal-hero__image :deep(img){object-position:65% center}
.journal-hero::after{background:linear-gradient(0deg,#0b0a09 0%,#000b 45%,#0003 100%)}
.journal-intro{padding-top:110px;padding-bottom:32px;gap:8px}
.journal-intro h1{font-size:clamp(2.35rem,9vw,3.2rem)}
.journal-intro .lead{font-size:.95rem;line-height:1.5}
.journal-tagline{font-size:1.08rem}

.hero-credit{font-size:.58rem}
}
.journal-hero::before{content:'';position:absolute;z-index:0;right:clamp(-270px,-12vw,-80px);bottom:clamp(-310px,-15vw,-120px);width:clamp(300px,46vw,720px);aspect-ratio:1;border:1px solid rgba(219,184,126,.42);border-radius:50%;pointer-events:none}.journal-intro{position:relative;z-index:1}@media(max-width:760px){.journal-hero::before{right:-160px;bottom:-155px;opacity:.65}}
</style>
