<template>
  <section id="presentation" class="about section" aria-labelledby="about-title">
    <div class="container about__inner">
      <h2 id="about-title" class="display title-lg">Derrière les platines</h2>
      <p class="lead">Une grande culture musicale, une sensibilité artistique et cette capacité à ressentir l’énergie d’un public. Nino partage bien plus que des morceaux : des moments, des émotions et le plaisir d’être ensemble.</p>
      <NuxtLink to="/presentation" class="btn about__link">Découvrir Nino <UiArrowIcon/></NuxtLink>
    </div>
  </section>
</template>
<style scoped>
.about{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(180deg,#080808,#111);border:0;padding-block:clamp(32px,4.5vw,66px);text-align:left}.about::before,.about::after{content:'';position:absolute;z-index:-1;pointer-events:none;border:1px solid #dbb87e38;border-radius:50%;width:clamp(260px,42vw,650px);aspect-ratio:1}.about::before{display:none}.about::after{right:-24vw;bottom:-15vw}.about__inner{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:clamp(30px,6vw,100px);row-gap:10px;justify-items:start;align-items:center}.about__inner>.eyebrow{grid-column:1}.about__inner>h2{grid-column:1;grid-row:2}.about__inner>.lead{grid-column:2;grid-row:1 / span 2}.about__inner>.about__link{grid-column:2;grid-row:3}.about h2{margin:0;color:var(--cream);font-size:clamp(1.75rem,3vw,2.65rem);line-height:1.15}.about .lead{max-width:65ch;margin:0;color:var(--muted);line-height:1.8}.about__link{margin-top:8px;border-color:var(--gold);color:var(--gold);white-space:normal;text-align:center}@media(max-width:760px){.about__inner{display:flex;flex-direction:column;align-items:flex-start;gap:14px}.about::before{left:-180px;top:-150px}.about::after{right:-190px;bottom:-140px}}
.about__inner>h2{grid-column:1;grid-row:1 / span 2;align-self:start;color:var(--gold);font-size:clamp(1.4rem,2.5vw,2rem)}.about__inner>.lead{grid-row:1}.about__inner>.about__link{grid-row:2}.about .lead{line-height:1.6}@media(max-width:760px){.about h2{font-size:1.35rem}.about__inner{gap:12px}.about{padding-block:28px}}
</style>
