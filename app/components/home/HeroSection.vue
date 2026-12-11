<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { Volume2, VolumeX } from 'lucide-vue-next'



// Vidéo de fond : jog de la CDJ qui tourne, foule coupée, étalonnée N&B chaud et assombrie
const media = {
  desktop: { video: '/videos/hero-nino.mp4', poster: '/images/hero-nino-poster.jpg' },
  mobile: { video: '/videos/hero-nino-mobile.mp4', poster: '/images/hero-nino-mobile-poster.jpg' }
}

const videoEl = ref<HTMLVideoElement | null>(null)
const heroAudio = ref<HTMLAudioElement | null>(null)
const soundOn = ref(false)
const soundtrackStart = 180
function seekSoundtrackStart() {
  const player = heroAudio.value
  if (player && Number.isFinite(player.duration) && player.duration > soundtrackStart && player.currentTime < soundtrackStart) player.currentTime = soundtrackStart
}
function repeatSoundtrack() {
  const player = heroAudio.value
  if (!player) return
  player.currentTime = soundtrackStart
  void startSound()
}
let audioRequest = 0
let autoAllowed = true
// Les navigateurs (surtout sur téléphone) interdisent le son tant que le visiteur n'a pas touché la page :
// la musique démarre donc au premier contact (toucher, clic ou touche), même pendant un défilement.
const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'] as const
function removeGestureFallback() {
  GESTURES.forEach(type => document.removeEventListener(type, firstInteraction, true))
}
function firstInteraction(event: Event) {
  if (!event.isTrusted || !autoAllowed) return
  if (event instanceof KeyboardEvent && (event.repeat || !['Enter',' '].includes(event.key))) return
  if (event instanceof PointerEvent && event.pointerType === 'mouse') return
  if (event.target instanceof Element && event.target.closest('a,button,input,textarea,select,[role=button],#mixes')) return
  removeGestureFallback()
  if (!soundOn.value) void startSound()
}
function enableGestureFallback() {
  if (!autoAllowed) return
  GESTURES.forEach(type => document.addEventListener(type, firstInteraction, { capture: true, passive: true }))
}
let idleTimer: ReturnType<typeof setTimeout> | undefined
function stopSound(remember = false) {
  ++audioRequest
  autoAllowed = false
  removeGestureFallback()
  if (idleTimer !== undefined) clearTimeout(idleTimer)
  heroAudio.value?.pause()
  soundOn.value = false
  if (remember) { try { sessionStorage.setItem('nino-hero-sound','off') } catch {} }
}
async function startSound(explicit = false) {
  const player = heroAudio.value
  if (!player) return
  const request = ++audioRequest
  player.volume = 0.22
  if (!player.getAttribute('src')) player.src = '/audio/remedy-extended-instrumental.mp3'
  seekSoundtrackStart()
  try {
    await player.play()
    if (request !== audioRequest) return
    soundOn.value = !player.paused
    removeGestureFallback()
    if (explicit) { try { sessionStorage.removeItem('nino-hero-sound') } catch {} }
  } catch (error) { if (request === audioRequest) { soundOn.value = false; if (!explicit && error instanceof DOMException && error.name === 'NotAllowedError') enableGestureFallback() } }
}
function goToMixes() {
  stopSound()
  document.getElementById('mixes')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}
function toggleSound() {
  if (idleTimer !== undefined) clearTimeout(idleTimer)
  if (soundOn.value || (heroAudio.value && !heroAudio.value.paused)) stopSound(true)
  else { autoAllowed = true; removeGestureFallback(); void startSound(true) }
}
function otherAudioPlaying(event: Event) {
  if (event.target instanceof HTMLAudioElement && event.target !== heroAudio.value) {
    if (idleTimer !== undefined) clearTimeout(idleTimer)
    stopSound()
  }
}
function onHeroAudioPlay() {
  document.querySelectorAll('audio').forEach(player => { if (player !== heroAudio.value) player.pause() })
  soundOn.value = true
}
let mqMobile: MediaQueryList | null = null
let mqMotion: MediaQueryList | null = null

function applyMedia() {
  const v = videoEl.value
  if (!v || !mqMobile || !mqMotion) return
  // Use the original wide composition on narrow screens to avoid the portrait crop and side bars.
  const target = media.desktop
  if (!v.src.endsWith(target.video)) {
    v.poster = target.poster
    v.src = target.video
    v.load()
  }
  if (mqMotion.matches) v.pause()
  else v.play().catch(() => {})
}

onMounted(() => {
  mqMobile = window.matchMedia('(max-width: 720px)')
  mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  mqMobile.addEventListener('change', applyMedia)
  mqMotion.addEventListener('change', applyMedia)
  applyMedia()
  document.addEventListener('play', otherAudioPlaying, true)
  // Defer optional audio so it does not compete with the hero poster.
  let disabled = false
  try { disabled = sessionStorage.getItem('nino-hero-sound') === 'off' } catch {}
  autoAllowed = !disabled && !mqMotion.matches
  if (autoAllowed) { enableGestureFallback(); void startSound() }
})

onBeforeUnmount(() => {
  if (idleTimer !== undefined) clearTimeout(idleTimer)
  stopSound()
  removeGestureFallback()
  document.removeEventListener('play', otherAudioPlaying, true)
  mqMobile?.removeEventListener('change', applyMedia)
  mqMotion?.removeEventListener('change', applyMedia)
})
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__media" aria-hidden="true">
      <video
        ref="videoEl"
        class="hero__video"
        :poster="media.desktop.poster"
        muted
        loop
        playsinline
        autoplay
        preload="metadata"
      />
      <div class="hero__veil" />
      <div class="hero__sheen" />
    </div>

    <!-- Sillon doré qui tourne lentement -->
    <svg class="hero__ring" viewBox="0 0 600 600" aria-hidden="true">
      <defs>
        <linearGradient id="heroRingGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#dbb87e" stop-opacity="0" />
          <stop offset="0.45" stop-color="#dbb87e" stop-opacity="0.85" />
          <stop offset="1" stop-color="#dbb87e" stop-opacity="0.05" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="300" r="290" fill="none" stroke="url(#heroRingGrad)" stroke-width="1.2" />
      <circle cx="300" cy="300" r="262" fill="none" stroke="#dbb87e" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="2 10" />
    </svg>

    <div class="hero__content container">
      <h1 id="hero-title" class="display title-xl hero__title">
        <span class="hero__line">NINO ARANGIO</span>
      </h1>

      <p class="hero__tagline">
        <span>DJ &amp; Producteur</span>
        
      </p>

      <div class="hero__services">
        <p class="hero__signature">Une identité musicale affirmée.<br>Une culture musicale sans frontières.</p>
        <p><span class="hero__description-full">Des DJ sets sur mesure, pensés pour chaque lieu, chaque événement et chaque public.</span><span class="hero__description-short">Des DJ sets sur mesure, pour chaque public.</span></p>
      </div>

      <div class="hero__ctas">
        <NuxtLink to="/reserver" class="btn">
          Booker une date
          <UiArrowIcon />
        </NuxtLink>
      </div>
    </div>

    <audio ref="heroAudio" preload="none" @loadedmetadata="seekSoundtrackStart" @ended="repeatSoundtrack" @play="onHeroAudioPlay" @pause="soundOn = false" @error="soundOn = false" />
    <button type="button" class="hero__sound" :aria-label="soundOn ? 'Couper la musique de fond' : 'Activer la musique de fond'" :title="soundOn ? 'Couper le son' : 'Activer le son'" @click="toggleSound">
      <Volume2 v-if="soundOn" :size="19" :stroke-width="1.5" aria-hidden="true" />
      <VolumeX v-else :size="19" :stroke-width="1.5" aria-hidden="true" />
    </button>
    <a href="#presentation" class="hero__scroll" aria-label="Découvrir la suite">
      <span />
    </a>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: clamp(540px, 80svh, 800px);
  display: flex;
  align-items: center;
  overflow: hidden;
  isolation: isolate;
  background: var(--bg);
}

/* ── Média ─────────────────────────────── */

.hero__media {
  position: absolute;
  inset: 0;
  z-index: -2;
  overflow: hidden;
}

.hero__video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 72% 50%;
  transform-origin: 72% 50%;
  animation: hero-zoom 28s ease-in-out infinite alternate;
}

@keyframes hero-zoom {
  from { transform: scale(1); }
  to { transform: scale(1.06); }
}

/* Voile : très sombre côté texte, plus léger côté platine */
.hero__veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.82) 32%, rgba(0, 0, 0, 0.35) 62%, rgba(0, 0, 0, 0.2) 100%),
    linear-gradient(0deg, var(--bg) 0%, rgba(0, 0, 0, 0) 30%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0) 22%);
}

/* Reflet doré qui glisse lentement */
.hero__sheen {
  position: absolute;
  inset: -20%;
  background: linear-gradient(115deg, transparent 42%, rgba(219, 184, 126, 0.07) 50%, transparent 58%);
  mix-blend-mode: screen;
  animation: hero-sheen 14s ease-in-out infinite;
}

@keyframes hero-sheen {
  0%, 100% { translate: -30% 0; }
  50% { translate: 30% 0; }
}

/* ── Sillon ───────────────────────────── */

.hero__ring {
  position: absolute;
  left: auto;
  right: -9vw;
  top: 59%;
  width: min(47vw, 58svh, 660px);
  opacity: .43;
  height: auto;
  translate: 0 -50%;
  z-index: -1;
  pointer-events: none;
  animation: hero-spin 60s linear infinite;
}

@keyframes hero-spin {
  to { rotate: 360deg; }
}

/* ── Contenu ──────────────────────────── */

.hero__content {
  padding-top: 112px;
  padding-bottom: 72px;
}

.hero__title {
  display: flex;
  flex-direction: column;
  font-weight: 400;
  letter-spacing: 0.045em;
  overflow-wrap: normal;
  text-shadow: 0 2px 30px rgba(0, 0, 0, 0.5);
}

.hero__line {
  display: block;
  opacity: 0;
  transform: translateY(40px);
  animation: line-in 1.2s var(--ease) forwards;
}

@keyframes line-in {
  to {
    opacity: 1;
    transform: none;
  }
}

.hero__tagline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5em 1em;
  margin: 24px 0 0;
  font-family: var(--font-ui);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--cream);
  opacity: 0;
  animation: line-in 1.2s var(--ease) 0.3s forwards;
}

.hero__tagline span {
  white-space: nowrap;
}

.hero__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--gold);
}

.hero__services {
  margin-top: 25px;
  opacity: 0;
  animation: line-in 1.2s var(--ease) 0.5s forwards;
}

.hero__services p {
  max-width: 46ch;
  margin: 0;
  font-size: clamp(.95rem, 1.2vw, 1.08rem);
  line-height: 1.75;
  color: #e5e0d8;
  font-weight: 400;
  text-wrap: pretty;
}

.hero__ctas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 28px;
  margin-top: 30px;
  opacity: 0;
  animation: line-in 1.2s var(--ease) 1s forwards;
}

.hero__listen {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  font-family: var(--font-ui);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--cream);
  transition: color 0.4s var(--ease);
}

.hero__play {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding-left: 2px;
  border: 1px solid var(--line);
  border-radius: 50%;
  transition: border-color 0.4s var(--ease), background 0.4s var(--ease);
}

.hero__listen:hover {
  color: var(--gold);
}

.hero__listen:hover .hero__play {
  border-color: var(--gold);
  background: rgba(219, 184, 126, 0.12);
}

/* ── Indicateur de scroll ─────────────── */

.hero__scroll {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  width: 44px;
  height: 38px;
  display: flex;
  justify-content: center;
}

.hero__scroll span {
  width: 1px;
  height: 100%;
  background: linear-gradient(var(--gold), transparent);
  animation: scroll-line 2.4s var(--ease) infinite;
  transform-origin: top;
}

@keyframes scroll-line {
  0% { transform: scaleY(0); }
  50% { transform: scaleY(1); }
  100% { transform: scaleY(1); opacity: 0; }
}

/* ── Mobile ───────────────────────────── */

@media (min-width: 721px) and (max-width: 1100px) {
  .hero { min-height: clamp(500px, 76svh, 680px); }
  .hero__content { padding-top: 108px; padding-bottom: 72px; }
  .hero__title { font-size: clamp(2.4rem, 5vw, 3.8rem); letter-spacing: .025em; }
  .hero__tagline { margin-top: 16px; font-size: .73rem; letter-spacing: .09em; }
  .hero__services { margin-top: 20px; }
  .hero__services p { max-width: 36ch; font-size: .98rem; }
  .hero__ctas { margin-top: 24px; gap: 12px 18px; }
  .hero__ctas .btn { padding: 14px 20px; min-height: 44px; }
  .hero__video { object-position: 68% 50%; }
  .hero__veil { background: linear-gradient(90deg,#000e 0%,#000b 42%,#0003 100%),linear-gradient(0deg,#000 0%,transparent 26%); }
  .hero__ring { right:-14vw; top:60%; width:min(45vw,50svh); opacity:.24; }
  .hero__scroll { bottom: 12px; height: 30px; }
}
@media (max-width: 720px) {
  .hero { align-items:center; min-height: max(490px, 72svh); }
  .hero__media { inset:0; mask-image:none; -webkit-mask-image:none; }
  .hero__video { object-position:50% 62%; transform-origin:50% 62%; animation:none; }
  .hero__veil { background:linear-gradient(180deg,#000e 0%,#000c 20%,rgba(0,0,0,.68) 48%,rgba(0,0,0,.32) 78%,#000 100%); }
  .hero__sheen,.hero__ring,.hero__scroll { display:none; }
  .hero__content { padding-top:100px; padding-bottom:86px; text-align:center; }
  .hero__title { font-size:clamp(1.75rem,7.2vw,2.8rem); letter-spacing:.02em; line-height:1.12; }
  .hero__tagline { flex-direction:column; justify-content:center; gap:5px; margin-top:12px; font-size:.68rem; letter-spacing:.09em; }
  .hero__dot { display:none; }
  .hero__services { margin-top:18px; }
  .hero__services p { max-width:32ch; margin-inline:auto; font-size:.94rem; line-height:1.62; }
  .hero__ctas { flex-direction:column; align-items:center; gap:10px; margin-top:22px; }
  .hero__ctas .btn { width:min(100%,270px); justify-content:center; min-height:44px; padding:11px 16px; font-size:.68rem; letter-spacing:.08em; }
  .hero__listen { font-size:.68rem; letter-spacing:.08em; gap:8px; min-height:44px; }
  .hero__play { width:32px; height:32px; }
}
@media (max-width:390px) {
  .hero__content { padding-top:94px; padding-bottom:76px; }
  .hero__title { font-size:clamp(1.55rem,7.3vw,2rem); }
  .hero__services p { font-size:.9rem; max-width:29ch; }
}
@media (max-height:520px) and (orientation:landscape) {
  .hero { min-height:440px; }
  .hero__content { padding-top:98px; padding-bottom:72px; }
  .hero__ring { display:none; }
}

@media (prefers-reduced-motion: reduce) {
  .hero__video,
  .hero__sheen,
  .hero__ring { animation: none; }
  .hero__line,.hero__tagline,.hero__services,.hero__ctas { animation:none; opacity:1; transform:none; }
  .hero__scroll span { animation:none; }
}

.hero__sound { position:absolute; z-index:3; right:clamp(16px,4vw,56px); bottom:max(22px,env(safe-area-inset-bottom)); width:44px; height:44px; display:grid; place-items:center; background:rgba(0,0,0,.62); border:1px solid rgba(219,184,126,.65); color:#dbb87e; border-radius:50%; cursor:pointer; transition:background .2s,color .2s; }
.hero__sound:hover { background:#dbb87e; color:#000; }
.hero__sound:focus-visible { outline:2px solid #fff; outline-offset:3px; }
@media(max-width:720px){.hero__sound{right:16px;bottom:max(16px,env(safe-area-inset-bottom));}}

.hero__description-short { display:none; }
.hero__listen { background:none; border:0; padding:0; cursor:pointer; }
@media(max-width:720px){
  .hero { display:flex; flex-direction:column; align-items:stretch; min-height:0; padding-top:76px; }
  .hero__media { position:relative; inset:auto; height:clamp(190px,56.25vw,405px); width:100%; z-index:0; order:0; overflow:hidden; background:#090909; }
  .hero__video { object-fit:cover; object-position:65% 50%; width:100%; height:100%; }
  .hero__veil { background:linear-gradient(180deg,rgba(0,0,0,.08),transparent 18%,transparent 80%,#000 100%); }
  .hero__content { order:1; position:relative; z-index:1; padding-top:12px; padding-bottom:30px; text-align:center; }
  .hero__title { font-size:clamp(1.7rem,6.6vw,2.4rem); line-height:1.15; }
  .hero__tagline { flex-direction:row; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px 8px; margin-top:8px; font-size:.62rem; letter-spacing:.06em; }
  .hero__services { margin-top:10px; }
  .hero__services p { font-size:.9rem; line-height:1.5; }
  .hero__description-full { display:none; }
  .hero__description-short { display:inline; }
  .hero__ctas { margin-top:16px; gap:6px; }
  .hero__ctas .btn { width:auto; min-width:210px; }
  .hero__sound { bottom:auto; top:calc(76px + clamp(190px,56.25vw,405px) - 58px); right:14px; }
  .hero__line,.hero__tagline,.hero__services,.hero__ctas { animation:none; opacity:1; transform:none; }
}

.hero__services .hero__signature { color: #dbb87e; font-size: clamp(1.05rem, 1.55vw, 1.5rem); line-height: 1.45; margin-bottom: 12px; }
</style>

