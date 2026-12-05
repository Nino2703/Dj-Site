<script setup lang="ts">
const {data:studio}=await useStudioContent()
const latest=computed(()=>[...(studio.value?.stories||[])].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2))
</script>
<template>
<section v-if="latest.length && !studio?.hiddenPages?.includes('/experience')" class="section journal theme-light"><div class="container"><header><div><span class="eyebrow journal-label">Dernières expériences</span><h2 class="display title-lg">Sur la route, en musique</h2></div><NuxtLink to="/experience" class="journal-link">Voir toutes les expériences <UiArrowIcon/></NuxtLink></header><div class="journal-grid"><JournalExperienceCard v-for="item in latest" :key="item.slug" :item="item"/></div></div></section>
</template>
<style scoped>
.journal{background:#fff;--gold:#806032;--muted:#59534c;--line-soft:#e6ded2;color:#171513;border-top:1px solid var(--line-soft)}.journal h2{color:#171513}header{display:flex;align-items:end;justify-content:space-between;gap:14px;margin-bottom:20px}.journal-label{font-family:var(--font-display);font-size:clamp(1.65rem,3vw,2.45rem);text-transform:none;letter-spacing:.025em}h2{font-size:clamp(1.15rem,1.8vw,1.55rem)}.journal-link{display:inline-flex;align-items:center;gap:10px;color:var(--gold);font-size:.85rem;min-height:44px}.journal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,2.4vw,28px)}@media(max-width:900px){.journal-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:650px){header{align-items:flex-start;flex-direction:column;gap:4px}.journal-grid{grid-template-columns:1fr}}
</style>
