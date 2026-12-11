<script setup lang="ts">
import { Play, Pause, Youtube, Music2, AudioLines, Cloud, Volume2, VolumeX } from 'lucide-vue-next'
import { mixes, site } from '~/data/site'

const platforms = [
  { name: 'YouTube', url: site.youtube, icon: Youtube },
  { name: 'Apple Music', url: site.appleMusic, icon: Music2 },
  { name: 'Spotify', url: site.spotify, icon: AudioLines },
  { name: 'SoundCloud', url: site.soundcloud, icon: Cloud }
]
const route = useRoute()
const isPreview = computed(() => stripLang(route.path) === '/')
const visibleMixes = computed(() => isPreview.value ? mixes.slice(0,2) : mixes)
const audio = ref<HTMLAudioElement | null>(null)
const selected = ref(-1)
const playing = ref(false)
const elapsed = ref(0)
const duration = ref(0)
const muted = ref(false)
const error = ref('')
let requestId = 0
let context: AudioContext | undefined
let analyser: AnalyserNode | undefined
let frame = 0
let bins: Uint8Array<ArrayBuffer> | undefined
const spectrum = ref<number[]>(Array(48).fill(0.035))
function initSpectrum(player: HTMLAudioElement) {
  try {
    if (!context) {
      const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) return
      context = new AudioContextClass()
      analyser = context.createAnalyser()
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = .72
      analyser.minDecibels = -85
      analyser.maxDecibels = -15
      context.createMediaElementSource(player).connect(analyser)
      analyser.connect(context.destination)
      bins = new Uint8Array(analyser.frequencyBinCount)
    }
    if (context.state === 'suspended') void context.resume().catch(() => {})
  } catch {
    // The native player remains usable when Web Audio is unavailable.
  }
}
function stopSpectrum() {
  cancelAnimationFrame(frame)
  frame = 0
  spectrum.value = Array(48).fill(.035)
}
function startSpectrum() {
  stopSpectrum()
  if (!analyser || !bins || !context || !playing.value || muted.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const render = () => {
    if (!analyser || !bins || !context || !playing.value || muted.value) { stopSpectrum(); return }
    analyser.getByteFrequencyData(bins)
    const hz = context.sampleRate / analyser.fftSize
    const values = Array.from({length:48}, (_, i) => {
      const lo = Math.max(1, Math.floor(45 * Math.pow(14000 / 45, i / 48) / hz))
      const hi = Math.min(bins!.length, Math.max(lo + 1, Math.ceil(45 * Math.pow(14000 / 45, (i + 1) / 48) / hz)))
      let peak = 0
      for (let j = lo; j < hi; j++) peak = Math.max(peak, bins![j] || 0)
      return Math.max(.035, Math.pow(peak / 255, 1.45))
    })
    spectrum.value = values
    frame = requestAnimationFrame(render)
  }
  frame = requestAnimationFrame(render)
}
watch([playing, muted], ([active, silent]) => {
  if (active && !silent) startSpectrum()
  else stopSpectrum()
})
const format = (value: number) => {
  const seconds = Math.floor(Number.isFinite(value) ? Math.max(0, value) : 0)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
async function toggle(index: number) {
  const player = audio.value
  const track = mixes[index]
  if (!player || !track) return
  const id = ++requestId
  error.value = ''
  if (selected.value === index && !player.paused) { player.pause(); return }
  if (selected.value !== index) {
    player.pause()
    selected.value = index
    elapsed.value = 0
    duration.value = 0
    player.src = track.src
  }
  initSpectrum(player)
  try { await player.play() }
  catch { if (id === requestId) { playing.value = false; error.value = 'Lecture indisponible. Veuillez réessayer.' } }
}
function sync() {
  const player = audio.value
  if (!player) return
  elapsed.value = player.currentTime || 0
  duration.value = Number.isFinite(player.duration) ? player.duration : 0
}
function seek(event: Event) {
  const player = audio.value
  if (player && duration.value > 0) player.currentTime = Number((event.target as HTMLInputElement).value)
}
function toggleMute() {
  muted.value = !muted.value
  if (audio.value) audio.value.muted = muted.value
}
onBeforeUnmount(() => { ++requestId; audio.value?.pause(); stopSpectrum(); void context?.close().catch(() => {}) })
</script>

<template>
  <section id="mixes" class="mixes section" aria-labelledby="mixes-title">
    <div class="mixes__inner container">
      <header class="mixes__head">
        <span class="eyebrow">Productions musicales</span>
        <h2 id="mixes-title" class="display title-lg">{{ isPreview ? 'À écouter' : 'Productions musicales' }}</h2>
        <p class="lead desktop-intro">{{ isPreview ? 'Deux titres à découvrir avant de retrouver toutes ses productions.' : 'Retrouvez les productions originales de Nino Arangio et écoutez les titres de son catalogue.' }}</p>
        <p class="mobile-intro">{{ isPreview ? 'Deux titres à découvrir.' : 'Retrouvez toutes ses productions.' }}</p>
        <div class="platforms">
          <span class="eyebrow platforms__label">Écouter sur</span>
          <div class="platforms__links">
            <a v-for="platform in platforms" :key="platform.name" :href="platform.url" target="_blank" rel="noopener noreferrer" :aria-label="'Écouter sur ' + platform.name + ' (nouvel onglet)'" :title="platform.name">
              <component :is="platform.icon" :size="20" :stroke-width="1.5" aria-hidden="true" />
              <span>{{ platform.name }}</span>
            </a>
          </div>
        </div>
      </header>
      <div class="mixes__list">
        <audio ref="audio" preload="none" @playing="playing = true" @waiting="playing = false" @pause="playing = false" @ended="playing = false" @timeupdate="sync" @loadedmetadata="sync" @durationchange="sync" />
        <article v-for="(mix, i) in visibleMixes" :key="mix.src" class="track" :class="{ 'track--active': selected === i }">
          <button class="track__play" type="button" :aria-label="(selected === i && playing ? 'Mettre en pause ' : 'Écouter ') + mix.title" @click="toggle(i)">
            <Pause v-if="selected === i && playing" :size="19" aria-hidden="true" />
            <Play v-else :size="19" aria-hidden="true" />
          </button>
          <div class="track__info">
            <h3>{{ mix.title }}</h3>
            <span class="track__genre">{{ mix.subtitle }}</span>
          </div>
          <span class="track__duration">{{ selected === i && duration ? format(duration) : mix.duration }}</span>
          <div v-if="selected === i" class="track__player">
            <div class="track__visual" :class="{ 'is-playing': playing && !muted }" aria-hidden="true">
              <span v-for="(level, bar) in spectrum" :key="bar" :style="{ transform: 'scaleY(' + level + ')' }" />
            </div>
            <div class="track__progress">
              <input type="range" min="0" :max="duration || 1" step="0.1" :value="elapsed" :disabled="!duration" :aria-label="'Progression de ' + mix.title" @input="seek">
              <span class="track__time">{{ format(elapsed) }}</span>
              <button type="button" class="track__mute" :aria-label="muted ? 'Rétablir le son' : 'Couper le son'" @click="toggleMute"><VolumeX v-if="muted" :size="18" aria-hidden="true" /><Volume2 v-else :size="18" aria-hidden="true" /></button>
            </div>
          </div>
        </article>
        <NuxtLink v-if="isPreview" to="/mixes" class="btn mixes__more">Découvrir la musique <UiArrowIcon/></NuxtLink><p v-if="error" role="alert" class="track__error">{{ error }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mixes__inner { display:grid; grid-template-columns:minmax(0,.85fr) minmax(0,1.5fr); gap:clamp(20px,4vw,48px); align-items:center; }
.mixes__head { display:grid; gap:12px; }
.mixes__head .lead { margin:0; }
.platforms { display:grid; gap:6px; margin-top:5px; }
.platforms__links { display:flex; flex-wrap:wrap; gap:0 16px; }
.platforms__links a { display:inline-flex; align-items:center; gap:6px; min-height:40px; color:var(--gold); font-family:var(--font-ui); font-size:.72rem; }
.platforms__links a:hover { color:#fff; }
.platforms__links a svg { flex-shrink:0; }
.mixes__list { min-width:0; }
.track { display:grid; grid-template-columns:44px minmax(0,1fr) auto; align-items:center; gap:12px; padding:13px 0; border-bottom:1px solid rgba(219,184,126,.19); }
.track__play { width:44px; height:44px; display:grid; place-items:center; border:1px solid var(--gold); border-radius:50%; color:var(--gold); background:transparent; }
.track__play:hover,.track--active .track__play { background:var(--gold); color:#000; }
.track__info { min-width:0; }
.track__info h3 { font-family:var(--font-display); font-size:clamp(.94rem,1.3vw,1.12rem); line-height:1.35; font-weight:500; margin:0 0 3px; overflow-wrap:anywhere; }
.track--active .track__info h3 { color:var(--gold); }
.track__genre,.track__duration { font-size:.78rem; color:var(--muted); }
.track__duration,.track__time { font-variant-numeric:tabular-nums; }
.track__player { grid-column:1/-1; min-width:0; padding:0 0 2px; }
.track__visual { display:flex; align-items:center; justify-content:space-between; height:58px; gap:3px; overflow:hidden; }
.track__visual span { display:block; flex:1; min-width:0; max-width:3px; height:100%; background:#dbb87e; border-radius:1px; transform-origin:center; }
.track__progress { display:flex; align-items:center; gap:8px; margin-top:0; }
.track__progress input { flex:1; min-width:0; accent-color:#dbb87e; }
.track__time { font-size:.75rem; color:var(--muted); min-width:34px; }
.track__mute { display:grid; place-items:center; min-height:44px; min-width:44px; background:none; border:0; color:var(--gold); }
.track__error { color:#fff; font-size:.85rem; }
@media(max-width:900px){
  .mixes__inner { grid-template-columns:1fr; gap:16px; }
  .mixes__head .lead { font-size:1rem; line-height:1.55; }
  .platforms__links { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 12px; }
  .track { padding:10px 0; gap:9px; }
  .track__visual { height:46px; gap:2px; }
}

.mobile-intro { display:none; }
@media(max-width:760px){
  .mixes__inner { gap:8px; }
  .mixes__head { gap:5px; }
  .mixes__head h2 { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .mixes__head .desktop-intro,.platforms__label,.platforms__links a span,.track__genre { display:none; }
  .mobile-intro { display:block; margin:0; color:var(--muted); font-size:.95rem; line-height:1.45; }
  .platforms { margin:2px 0 0; }
  .platforms__links { display:flex; flex-wrap:nowrap; gap:12px; }
  .platforms__links a { justify-content:center; width:44px; min-height:44px; }
  .platforms__links a svg { width:21px; height:21px; }
  .track { padding:5px 0; gap:8px; grid-template-columns:44px minmax(0,1fr) auto; }
  .track__play { width:36px; height:36px; margin:4px; position:relative; }
  .track__play::after { content:''; position:absolute; inset:-4px; }
  .track__play svg { width:16px; height:16px; }
  .track__info h3 { margin:0; font-size:.9rem; }
  .track__duration { font-size:.72rem; }
  .track__visual:not(.is-playing) { display:none; }
  .track__visual { height:32px; }
  .track__progress { gap:6px; }
  .track__player { padding:0; }
}
.mixes__more{margin-top:18px;justify-self:start;white-space:normal;text-align:center}
</style>
