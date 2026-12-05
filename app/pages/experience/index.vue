<script setup lang="ts">
import { photos } from '~/data/site'
import { experienceCategories, type ExperienceCategory } from '~/data/experiences'
import { ArrowUpRight, ArrowDown } from 'lucide-vue-next'
useSeoMeta({title:'Suivre — Expériences et journal événementiel',description:'Retrouvez les événements, collaborations et reportages musicaux de NINO ARANGIO.'})
const {data:studio}=await useStudioContent()
const publicExperiences=computed(()=>[...(studio.value?.stories||[])].sort((a,b)=>b.date.localeCompare(a.date)))
const category=ref<ExperienceCategory|'all'>('all')
const filters=[{id:'all' as const,label:'Tous'},...Object.entries(experienceCategories).map(([id,label])=>({id:id as ExperienceCategory,label}))]
const featured=computed(()=>category.value==='all'?publicExperiences.value.find(e=>e.featured&&e.status==='reportage'):undefined)
const visible=computed(()=>publicExperiences.value.filter(e=>(category.value==='all'||e.category===category.value)&&e.slug!==featured.value?.slug))
</script>
<template>
<div class="journal-page">
  <header class="journal-hero">
    <div class="journal-hero__image"><UiPhoto :src="photos.club.src" alt="Ambiance de club, visuel d’illustration" sizes="100vw" :widths="[480,800,1200,1600]" loading="eager" fetchpriority="high"/></div>
    <div class="container journal-intro">
      <span class="eyebrow journal-label">Le journal</span>
      <h1 class="display">Suivre<span>.</span></h1>
      <p class="journal-tagline">Des moments uniques, des souvenirs en musique.</p>
      <p class="lead">Retour sur les événements et les collaborations qui jalonnent le parcours de Nino Arangio.</p>
      <a href="#journal" class="journal-scroll">Explorer les expériences <ArrowDown :size="17" :stroke-width="1.5"/></a>
    </div>
    <span class="hero-credit">Visuel d’illustration</span>
  </header>
  <section id="journal" class="container journal-content" aria-label="Journal des événements">
    <div class="journal-section-head"><div><span class="eyebrow">Sur la route</span><h2 class="display title-lg">Les rencontres musicales</h2></div><span class="journal-count">{{ publicExperiences.length }} références</span></div>
    <nav class="filters" aria-label="Filtrer les expériences"><button v-for="filter in filters" :key="filter.id" type="button" :aria-pressed="category===filter.id" @click="category=filter.id">{{filter.label}}</button></nav>
    <article v-if="featured" class="featured">
      <NuxtLink :to="'/experience/'+featured.slug" class="featured-media"><UiPhoto :src="featured.cover" :alt="featured.coverAlt" sizes="(max-width:760px) 100vw, 60vw" :widths="[480,800,1200]"/><span v-if="featured.illustrative" class="credit">Visuel d’illustration</span></NuxtLink>
      <div class="featured-text"><span class="eyebrow">À la une · {{experienceCategories[featured.category]}}</span><h2 class="display title-lg">{{featured.title}}</h2><p class="meta">{{featured.dateLabel}} · {{featured.city}}</p><p>{{featured.excerpt}}</p><NuxtLink :to="'/experience/'+featured.slug" class="story-link">Découvrir cette expérience <ArrowUpRight :size="17"/></NuxtLink></div>
    </article>
    <h2 v-if="featured && visible.length" class="display archive-heading">À travers les événements</h2>
    <div v-if="visible.length" class="stories"><JournalExperienceCard v-for="item in visible" :key="item.slug" :item="item"/></div>
    <p v-else-if="!featured" class="empty">Aucune expérience publiée dans cette catégorie pour le moment.</p>
  </section>
  <HomeCtaSection/>
</div>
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
.journal-content{padding-top:clamp(26px,4vw,48px);padding-bottom:48px;scroll-margin-top:90px}
.journal-section-head{display:flex;align-items:end;justify-content:space-between;gap:12px;margin-bottom:16px}
.journal-section-head h2{margin-top:5px}
.journal-count{color:var(--muted);font-size:.77rem;white-space:nowrap}
.filters{display:flex;flex-wrap:wrap;gap:0 24px;border-bottom:1px solid rgba(219,184,126,.22);margin-bottom:26px}
.filters button{min-height:44px;background:transparent;border:0;border-bottom:1px solid transparent;color:var(--muted);padding:4px 0;font-size:.83rem;text-align:left}
.filters button[aria-pressed=true]{color:var(--gold);border-bottom-color:var(--gold)}
.featured{display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(24px,5vw,64px);align-items:center;margin-bottom:34px;padding-bottom:32px;border-bottom:1px solid rgba(219,184,126,.2)}
.featured-media{position:relative;display:block;aspect-ratio:16/10;overflow:hidden}
.featured-media :deep(img){width:100%;height:100%;object-fit:cover;filter:grayscale(1) sepia(.12) brightness(.85);transition:transform .5s}
.featured-media:hover :deep(img){transform:scale(1.025)}
.credit{position:absolute;bottom:0;right:0;background:#000b;color:#fff;padding:4px 8px;font-size:.65rem}
.featured-text{display:grid;gap:12px;justify-items:start}
.featured-text h2{font-size:clamp(1.55rem,3vw,2.4rem);line-height:1.2}
.featured-text p{margin:0;color:var(--muted);max-width:42ch}
.meta{font-size:.8rem}
.story-link{display:inline-flex;align-items:center;gap:10px;color:var(--gold);min-height:44px;font-size:.9rem;border-bottom:1px solid #dbb87e55}
.archive-heading{font-size:1.35rem;margin:0 0 18px}
.stories{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(18px,3vw,36px)}
.empty{padding:20px 0;color:var(--muted)}
@media(max-width:760px){
.journal-hero{min-height:370px}
.journal-hero__image :deep(img){object-position:65% center}
.journal-hero::after{background:linear-gradient(0deg,#0b0a09 0%,#000b 45%,#0003 100%)}
.journal-intro{padding-top:110px;padding-bottom:32px;gap:8px}
.journal-intro h1{font-size:clamp(2.35rem,9vw,3.2rem)}
.journal-intro .lead{font-size:.95rem;line-height:1.5}
.journal-tagline{font-size:1.08rem}
.journal-content{padding-bottom:30px}
.filters{gap:0 14px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
.filters button{flex-shrink:0;font-size:.75rem}
.featured{grid-template-columns:1fr;gap:15px;margin-bottom:24px;padding-bottom:22px}
.stories{grid-template-columns:1fr}
.hero-credit{font-size:.58rem}
}
@media(prefers-reduced-motion:reduce){.featured-media :deep(img){transition:none}}
</style>
