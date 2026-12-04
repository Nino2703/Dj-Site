<script setup lang="ts">
import { ArrowLeft, Monitor, Tablet, Smartphone, Undo2, Upload, Eye, EyeOff, ChevronUp, ChevronDown, GripVertical, Plus, Trash2, AlignLeft, AlignCenter, AlignRight, RotateCcw, CornerLeftUp, Type, Image as ImageIcon, Palette, LayoutList, LogOut } from 'lucide-vue-next'
import { emptyEdits, normalizePath, scopeKey, blockLabels, type SiteEdits, type EdPage, type EdEdit, type EdBlockType } from '~/utils/editor-apply'

useSeoMeta({ title: 'Éditeur visuel', robots: 'noindex, nofollow' })

// ── Connexion ──
const auth = ref<{ authed: boolean; github: boolean } | null>(null)
const password = ref('')
const loginError = ref('')
onMounted(async () => {
  auth.value = await $fetch('/api/admin/me').catch(() => ({ authed: false, github: false }))
  if (auth.value?.authed) await load()
})
async function login() {
  loginError.value = ''
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } })
    auth.value = await $fetch('/api/admin/me')
    await load()
  } catch (e: any) {
    loginError.value = e?.data?.statusMessage || 'Connexion impossible'
  }
}
async function logout() {
  if (dirty.value && !confirm('Des modifications ne sont pas publiées. Quitter ?')) return
  await $fetch('/api/admin/logout', { method: 'POST' })
  auth.value = { authed: false, github: false }
}

// ── Données ──
const data = ref<SiteEdits>(emptyEdits())
const history = ref<string[]>([])
const dirty = ref(false)
const revision = ref('')
const loaded = ref(false)
const saving = ref(false)
const status = ref('')
let lastKey = '', lastAt = 0

async function load() {
  loaded.value = false
  let snapshot: {data:SiteEdits;revision:string}
  try { snapshot = await $fetch('/api/admin/edits') }
  catch { status.value = 'Stockage indisponible : rechargez la page avant de modifier.'; return }
  const d = snapshot.data
  revision.value = snapshot.revision
  loaded.value = true
  data.value = { ...emptyEdits(), ...d, theme: { ...(d?.theme || {}) }, pages: { ...(d?.pages || {}) } }
  history.value = []
  dirty.value = false
  push()
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

function commit(mut: (d: SiteEdits) => void, key = '') {
  if (!loaded.value) return
  const now = Date.now()
  if (!key || key !== lastKey || now - lastAt > 900) {
    history.value.push(JSON.stringify(data.value))
    if (history.value.length > 100) history.value.shift()
  }
  lastKey = key
  lastAt = now
  mut(data.value)
  dirty.value = true
  status.value = ''
  push()
}
function undo() {
  const prev = history.value.pop()
  if (!prev) return
  data.value = JSON.parse(prev)
  dirty.value = true
  push()
}

function pageOf(d: SiteEdits, key: string): EdPage {
  return (d.pages[key] ||= { edits: {}, blocks: {} })
}
function editOf(d: SiteEdits, id: string): EdEdit {
  const p = pageOf(d, scopeKey(id, pageKey.value))
  return (p.edits[id] ||= {})
}
function prune(d: SiteEdits) {
  for (const [k, p] of Object.entries(d.pages)) {
    for (const [id, e] of Object.entries(p.edits)) {
      if (e.style && !Object.keys(e.style).length) delete e.style
      if (!Object.keys(e).length) delete p.edits[id]
    }
    if (!Object.keys(p.edits).length && !Object.keys(p.blocks).length && !p.order?.length) delete d.pages[k]
  }
}

async function save() {
  if (!loaded.value || saving.value || uploading.value) return
  saving.value = true
  status.value = 'Publication…'
  try {
    const d = clone(data.value)
    prune(d)
    const r = await $fetch<{ github: boolean; revision:string }>('/api/admin/save', { method: 'POST', body: { data: d, revision: revision.value } })
    revision.value = r.revision
    const current = clone(data.value)
    prune(current)
    dirty.value = JSON.stringify(current) !== JSON.stringify(d)
    status.value = dirty.value ? 'Version publiée ; de nouvelles modifications restent à publier.' : r.github ? 'Publié ✓ — visible sur le site d’ici quelques secondes' : 'Enregistré en local ✓'
  } catch (e: any) {
    status.value = 'Erreur : ' + (e?.data?.statusMessage || 'publication impossible')
  } finally {
    saving.value = false
  }
}
if (import.meta.client) {
  window.addEventListener('beforeunload', (e) => { if (dirty.value) e.preventDefault() })
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !(e.target as HTMLElement)?.isContentEditable) { e.preventDefault(); undo() }
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() }
  })
}

// ── Pages & aperçu ──
const pages = [
  { name: 'Accueil', path: '/' }, { name: 'Présentation', path: '/presentation' }, { name: 'Prestations', path: '/prestations' },
  { name: 'Suivre', path: '/experience' }, { name: 'Écouter', path: '/mixes' }, { name: 'Agenda', path: '/agenda' },
  { name: 'Contacter', path: '/reserver' }, { name: 'Contact', path: '/contact' }, { name: 'Mentions légales', path: '/mentions-legales' }
]
const pagePath = ref('/')
const pageKey = computed(() => normalizePath(pagePath.value))
const device = ref<'desktop' | 'tablet' | 'mobile'>('desktop')
const tab = ref<'sections' | 'element' | 'theme'>('sections')

type Info = {
  id: string; tag: string; label: string; text: boolean; image: boolean; video: boolean; link: boolean; section: boolean; block: boolean
  imageChild: string; src: string; alt: string; href: string; style: Record<string, string | number>
}
type Section = { key: string; label: string; hidden: boolean; block: boolean }
const sel = ref<Info | null>(null)
const sections = ref<Section[]>([])
const themeDefaults = ref<Record<string, string>>({})
let runtime: any = null
let pendingSelect = ''
const heroImage = ref<Info|null>(null)
const heroText = ref<{id:string;label:string}[]>([])

function push() {
  runtime?.render(clone(data.value))
}
watch(pagePath, () => { runtime = null; sel.value = null; sections.value = []; heroImage.value = null; heroText.value = [] })

if (import.meta.client) {
  ;(window as any).__ninoEditor = {
    ready(api: any) {
      runtime = api
      themeDefaults.value = api.themeDefaults()
      push()
    },
    select(info: Info | null) {
      sel.value = info
      if (info) tab.value = 'element'
    },
    sections(list: Section[]) {
      sections.value = list
      heroImage.value = runtime?.heroImage() || null
      heroText.value = runtime?.heroText() || []
      if (pendingSelect) { const id = pendingSelect; pendingSelect = ''; runtime?.select(id) }
    },
    textEdited(id: string, html: string) {
      commit(d => { editOf(d, id).html = html })
    },
    async imageDropped(id: string, file: File) {
      await replaceImage(id, file)
    }
  }
}

// ── Modifications de l'élément sélectionné ──
const val = (e: Event) => (e.target as HTMLInputElement).value
function setStyle(prop: string, value: string) {
  const id = sel.value?.id
  if (!id) return
  commit((d) => {
    const e = editOf(d, id)
    e.style ||= {}
    if (value === '') delete e.style[prop]
    else e.style[prop] = value
  }, id + prop)
}
function setField(field: 'alt' | 'href' | 'src', value: string) {
  const id = sel.value?.id
  if (!id) return
  commit(d => { editOf(d, id)[field] = value }, id + field)
}
function edited(prop: string) {
  const id = sel.value?.id
  return !!id && !!data.value.pages[scopeKey(id, pageKey.value)]?.edits[id]?.style?.[prop]
}
function resetElement() {
  const id = sel.value?.id
  if (!id) return
  commit((d) => { delete pageOf(d, scopeKey(id, pageKey.value)).edits[id] })
}
function toggleHidden(id: string) {
  commit((d) => { const e = editOf(d, id); if (e.hidden) delete e.hidden; else e.hidden = true })
}
function selectParent() {
  const id = sel.value?.id
  if (!id?.includes('.')) return
  runtime?.select(id.slice(0, id.lastIndexOf('.')))
}

// ── Images ──
const uploading = ref(false)
async function compress(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise(r => c.toBlob(b => r(b || file), 'image/webp', 0.85))
}
async function replaceImage(id: string, file: File) {
  if (!file.type.startsWith('image/')) return
  if (uploading.value) return
  const targetPage = pageKey.value
  uploading.value = true
  status.value = 'Envoi de l’image…'
  try {
    const blob = await compress(file)
    const fd = new FormData()
    fd.append('file', blob, file.name.replace(/\.[^.]+$/, '') + (blob.type === 'image/webp' ? '.webp' : '.' + file.name.split('.').pop()))
    const { url } = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd })
    commit((d) => {
      const p = pageOf(d, scopeKey(id, targetPage))
      const e = (p.edits[id] ||= {})
      e.src = url
      if (!e.alt) e.alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
    })
    status.value = 'Image ajoutée ✓ (pensez à publier)'
  } catch (e: any) {
    status.value = 'Erreur : ' + (e?.data?.statusMessage || 'envoi impossible')
  } finally {
    uploading.value = false
  }
}
function resetHeroImage() {
  const id = heroImage.value?.id
  if (!id) return
  commit(d => { const e = editOf(d,id); delete e.src; delete e.alt })
}
function onPick(e: Event, id: string) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) replaceImage(id, f)
  ;(e.target as HTMLInputElement).value = ''
}
function onDrop(e: DragEvent, id: string) {
  const f = e.dataTransfer?.files?.[0]
  if (f) replaceImage(id, f)
}

// ── Sections : ordre, ajout, suppression ──
const addOpen = ref(false)
let dragFrom = -1
function setOrder(keys: string[]) {
  commit((d) => { pageOf(d, pageKey.value).order = keys })
}
function move(i: number, dir: number) {
  const keys = sections.value.map(s => s.key)
  const j = i + dir
  if (j < 0 || j >= keys.length) return
  ;[keys[i], keys[j]] = [keys[j]!, keys[i]!]
  setOrder(keys)
}
function dropOn(i: number) {
  if (dragFrom < 0 || dragFrom === i) return
  const keys = sections.value.map(s => s.key)
  const [k] = keys.splice(dragFrom, 1)
  keys.splice(i, 0, k!)
  dragFrom = -1
  setOrder(keys)
}
function addBlock(type: EdBlockType) {
  const id = 'b_' + Math.random().toString(36).slice(2, 8)
  const keys = sections.value.map(s => s.key)
  const current = sel.value?.id.split('.')[0]
  const idx = current && keys.includes(current) ? keys.indexOf(current) + 1 : keys.length
  keys.splice(idx, 0, id)
  pendingSelect = id
  addOpen.value = false
  commit((d) => {
    const p = pageOf(d, pageKey.value)
    p.blocks[id] = { type }
    p.order = keys
  })
}
function removeBlock(id: string) {
  if (!confirm('Supprimer cette section ?')) return
  sel.value = null
  commit((d) => {
    const p = pageOf(d, pageKey.value)
    delete p.blocks[id]
    p.order = p.order?.filter(k => k !== id)
    Object.keys(p.edits).forEach((k) => { if (k === id || k.startsWith(id + '.')) delete p.edits[k] })
  })
}
function resetPage() {
  if (!confirm('Remettre toute cette page dans son état d’origine ?')) return
  sel.value = null
  commit((d) => { delete d.pages[pageKey.value] })
}

// ── Thème global ──
const themeColors = [
  ['--bg', 'Fond principal'], ['--bg-2', 'Fond secondaire'], ['--surface', 'Fond des cartes'],
  ['--gold', 'Couleur d’accent'], ['--cream', 'Titres'], ['--text', 'Texte'], ['--muted', 'Texte secondaire']
] as const
const fonts = [
  ['', 'Par défaut'], ["'Red Hat Display', system-ui, sans-serif", 'Red Hat Display'],
  ["'Montserrat', system-ui, sans-serif", 'Montserrat'], ["'Arimo', Arial, sans-serif", 'Arimo']
] as const
function setTheme(k: string, v: string) {
  commit((d) => { if (v) d.theme[k] = v; else delete d.theme[k] }, 'theme' + k)
}
const themeValue = (k: string) => data.value.theme[k] || themeDefaults.value[k] || '#000000'

const weights = [['300', 'Fin'], ['400', 'Normal'], ['500', 'Medium'], ['600', 'Semi-gras'], ['700', 'Gras'], ['800', 'Extra-gras']]
const blockTypes = Object.entries(blockLabels) as [EdBlockType, string][]
</script>

<template>
  <div class="edz">
    <div v-if="!auth" class="login"><p>Chargement…</p></div>

    <form v-else-if="!auth.authed" class="login" @submit.prevent="login">
      <img src="/images/logo-nino-navigation.svg" alt="NINO ARANGIO" width="150" height="51">
      <h1>Éditeur du site</h1>
      <label>Mot de passe<input v-model="password" type="password" autocomplete="current-password" required></label>
      <p v-if="loginError" class="err">{{ loginError }}</p>
      <button class="primary" type="submit">Se connecter</button>
      <NuxtLink to="/admin" class="quiet">Retour au studio</NuxtLink>
    </form>

    <div v-else class="shell">
      <header class="top">
        <NuxtLink to="/admin" class="icon-btn" aria-label="Retour au studio"><ArrowLeft :size="18" /></NuxtLink>
        <select v-model="pagePath" aria-label="Page à modifier">
          <option v-for="p in pages" :key="p.path" :value="p.path">{{ p.name }}</option>
        </select>
        <div class="devices">
          <button v-for="d in [{ id: 'desktop', icon: Monitor }, { id: 'tablet', icon: Tablet }, { id: 'mobile', icon: Smartphone }]" :key="d.id" :class="{ on: device === d.id }" :aria-label="d.id" @click="device = d.id as any">
            <component :is="d.icon" :size="17" />
          </button>
        </div>
        <span class="status" role="status">{{ status || (dirty ? 'Modifications non publiées' : 'À jour') }}</span>
        <button class="icon-btn" :disabled="!history.length" title="Annuler (Ctrl+Z)" @click="undo"><Undo2 :size="18" /></button>
        <button class="primary" :disabled="saving || uploading || !dirty || !loaded" @click="save">Publier</button>
        <button class="icon-btn" title="Se déconnecter" @click="logout"><LogOut :size="17" /></button>
      </header>

      <aside class="side">
        <nav class="tabs">
          <button :class="{ on: tab === 'sections' }" @click="tab = 'sections'"><LayoutList :size="15" /> Sections</button>
          <button :class="{ on: tab === 'element' }" @click="tab = 'element'"><Type :size="15" /> Élément</button>
          <button :class="{ on: tab === 'theme' }" @click="tab = 'theme'"><Palette :size="15" /> Couleurs</button>
        </nav>

        <!-- Sections de la page -->
        <div v-if="tab === 'sections'" class="pane">
          <p class="hint">Glissez les sections pour changer leur ordre. Cliquez sur un élément dans l’aperçu pour le modifier, double-cliquez sur un texte pour l’écrire.</p>
          <div v-if="heroImage" class="group">
            <h3>Bannière — photo de fond</h3>
            <img :src="heroImage.src" alt="Photo actuelle de la bannière" class="thumb">
            <label class="drop" @dragover.prevent @drop.prevent="onDrop($event, heroImage.id)">
              <Upload :size="18"/> {{ uploading ? 'Envoi…' : 'Changer la photo de fond' }}
              <input type="file" accept="image/*" :disabled="uploading || !loaded" @change="onPick($event, heroImage.id)">
            </label>
            <button class="quiet" @click="resetHeroImage"><RotateCcw :size="14"/> Rétablir la photo d’origine</button>
            <button v-for="item in heroText" :key="item.id" class="secondary" @click="runtime?.select(item.id);runtime?.edit(item.id)"><Type :size="15"/> Modifier : {{item.label}}</button>
            <p class="hint small">Cliquez sur Publier pour enregistrer vos modifications sur le site.</p>
          </div>
          <ul class="sections">
            <li
              v-for="(s, i) in sections" :key="s.key" draggable="true" :class="{ off: s.hidden, cur: sel?.id === s.key }"
              @dragstart="dragFrom = i" @dragover.prevent @drop="dropOn(i)" @click="runtime?.select(s.key)"
            >
              <GripVertical :size="15" class="grip" />
              <span class="name">{{ s.label }}</span>
              <button title="Monter" @click.stop="move(i, -1)"><ChevronUp :size="15" /></button>
              <button title="Descendre" @click.stop="move(i, 1)"><ChevronDown :size="15" /></button>
              <button :title="s.hidden ? 'Afficher' : 'Masquer'" @click.stop="toggleHidden(s.key)"><EyeOff v-if="s.hidden" :size="15" /><Eye v-else :size="15" /></button>
              <button v-if="s.block" title="Supprimer" @click.stop="removeBlock(s.key)"><Trash2 :size="15" /></button>
            </li>
          </ul>
          <p v-if="!sections.length" class="hint">Chargement de l’aperçu…</p>
          <button class="add" @click="addOpen = !addOpen"><Plus :size="16" /> Ajouter une section</button>
          <div v-if="addOpen" class="add-grid">
            <button v-for="[t, l] in blockTypes" :key="t" @click="addBlock(t)">{{ l }}</button>
          </div>
          <p class="hint small">La nouvelle section s’ajoute après la section sélectionnée.</p>
          <button class="quiet danger" @click="resetPage"><RotateCcw :size="14" /> Rétablir la page d’origine</button>
        </div>

        <!-- Élément sélectionné -->
        <div v-else-if="tab === 'element'" class="pane">
          <p v-if="!sel" class="hint">Cliquez sur un titre, un texte, une image ou une section dans l’aperçu.</p>
          <template v-else>
            <div class="sel-head">
              <strong>{{ sel.label }}</strong>
              <button v-if="sel.id.includes('.')" class="quiet" @click="selectParent"><CornerLeftUp :size="14" /> Bloc parent</button>
            </div>

            <div v-if="sel.text" class="group">
              <button class="secondary" @click="runtime?.edit(sel.id)"><Type :size="15" /> Modifier le texte</button>
              <p class="hint small">Ou double-cliquez sur le texte. Entrée pour valider, Maj+Entrée pour aller à la ligne.</p>
            </div>

            <div v-if="sel.image || sel.imageChild" class="group">
              <h3>Image</h3>
              <button v-if="!sel.image" class="secondary" @click="runtime?.select(sel.imageChild)"><ImageIcon :size="15" /> Sélectionner l’image</button>
              <template v-else>
                <img :src="sel.src" alt="" class="thumb">
                <label class="drop" @dragover.prevent @drop.prevent="onDrop($event, sel.id)">
                  <Upload :size="18" /> {{ uploading ? 'Envoi…' : 'Cliquez ou déposez une image' }}
                  <input type="file" accept="image/*" @change="onPick($event, sel.id)">
                </label>
                <label>Description (SEO / accessibilité)<input :value="sel.alt" @input="setField('alt', val($event))"></label>
              </template>
            </div>

            <div v-if="sel.video" class="group">
              <h3>Vidéo</h3>
              <label>Adresse de la vidéo (MP4)<input :value="sel.src" @change="setField('src', val($event))"></label>
            </div>

            <div v-if="sel.link" class="group">
              <label>Lien<input :value="sel.href" placeholder="/reserver ou https://…" @change="setField('href', val($event))"></label>
            </div>

            <div class="group">
              <h3>Texte</h3>
              <div class="row">
                <label>Couleur<input type="color" :value="sel.style.color || '#ffffff'" @input="setStyle('color', val($event))"></label>
                <button v-if="edited('color')" class="quiet" @click="setStyle('color', '')">Par défaut</button>
              </div>
              <label>Taille : {{ sel.style['font-size'] }} px<input type="range" min="10" max="140" :value="sel.style['font-size']" @input="setStyle('font-size', val($event) + 'px')"></label>
              <div class="row">
                <label>Graisse<select :value="sel.style['font-weight']" @change="setStyle('font-weight', val($event))"><option v-for="[v, l] in weights" :key="v" :value="v">{{ l }}</option></select></label>
                <label>Casse<select :value="sel.style['text-transform']" @change="setStyle('text-transform', val($event))"><option value="none">Normale</option><option value="uppercase">MAJUSCULES</option></select></label>
              </div>
              <div class="seg">
                <button :class="{ on: sel.style['text-align'] === 'left' || sel.style['text-align'] === 'start' }" @click="setStyle('text-align', 'left')"><AlignLeft :size="16" /></button>
                <button :class="{ on: sel.style['text-align'] === 'center' }" @click="setStyle('text-align', 'center')"><AlignCenter :size="16" /></button>
                <button :class="{ on: sel.style['text-align'] === 'right' }" @click="setStyle('text-align', 'right')"><AlignRight :size="16" /></button>
              </div>
            </div>

            <div class="group">
              <h3>Fond & espacements</h3>
              <div class="row">
                <label>Couleur de fond<input type="color" :value="sel.style['background-color'] || '#000000'" @input="setStyle('background-color', val($event))"></label>
                <button v-if="edited('background-color')" class="quiet" @click="setStyle('background-color', '')">Par défaut</button>
              </div>
              <label>Espace intérieur haut : {{ sel.style['padding-top'] }} px<input type="range" min="0" max="240" :value="sel.style['padding-top']" @input="setStyle('padding-top', val($event) + 'px')"></label>
              <label>Espace intérieur bas : {{ sel.style['padding-bottom'] }} px<input type="range" min="0" max="240" :value="sel.style['padding-bottom']" @input="setStyle('padding-bottom', val($event) + 'px')"></label>
              <label>Marge haut : {{ sel.style['margin-top'] }} px<input type="range" min="-60" max="200" :value="sel.style['margin-top']" @input="setStyle('margin-top', val($event) + 'px')"></label>
              <label>Marge bas : {{ sel.style['margin-bottom'] }} px<input type="range" min="-60" max="200" :value="sel.style['margin-bottom']" @input="setStyle('margin-bottom', val($event) + 'px')"></label>
              <label>Arrondi des angles : {{ sel.style['border-radius'] }} px<input type="range" min="0" max="80" :value="sel.style['border-radius']" @input="setStyle('border-radius', val($event) + 'px')"></label>
            </div>

            <div class="group actions">
              <button class="secondary" @click="toggleHidden(sel.id)"><EyeOff :size="15" /> Masquer / afficher</button>
              <button v-if="sel.block" class="secondary danger" @click="removeBlock(sel.id)"><Trash2 :size="15" /> Supprimer la section</button>
              <button class="quiet" @click="resetElement"><RotateCcw :size="14" /> Rétablir cet élément</button>
            </div>
          </template>
        </div>

        <!-- Thème -->
        <div v-else class="pane">
          <p class="hint">Ces couleurs s’appliquent à tout le site.</p>
          <div v-for="[k, l] in themeColors" :key="k" class="row theme">
            <label>{{ l }}<input type="color" :value="themeValue(k)" @input="setTheme(k, val($event))"></label>
            <button v-if="data.theme[k]" class="quiet" @click="setTheme(k, '')">Par défaut</button>
          </div>
          <label>Police des titres<select :value="data.theme['--font-display'] || ''" @change="setTheme('--font-display', val($event))"><option v-for="[v, l] in fonts" :key="l" :value="v">{{ l }}</option></select></label>
          <label>Police du texte<select :value="data.theme['--font-body'] || ''" @change="setTheme('--font-body', val($event))"><option v-for="[v, l] in fonts" :key="l" :value="v">{{ l }}</option></select></label>
        </div>
      </aside>

      <main class="canvas">
        <div class="frame" :class="device">
          <iframe :key="pagePath" :src="pagePath + '?edit=1'" title="Aperçu modifiable du site" />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.edz{--ink:#20201e;--muted-a:#74736e;--bd:#e3e1dc;--acc:#b28b4d;font-family:Arimo,Arial,sans-serif;font-size:13px;color:var(--ink);background:#f6f5f2;min-height:100dvh}
.edz *{box-sizing:border-box}.edz button,.edz input,.edz select{font:inherit}.edz button{cursor:pointer}
.login{max-width:360px;margin:12vh auto;display:grid;gap:14px;background:#fff;border:1px solid var(--bd);border-radius:10px;padding:28px}
.login img{background:#121212;padding:10px;border-radius:6px;width:100%;height:60px;object-fit:contain}.login h1{font-size:20px;font-weight:500;margin:0}.err{color:#b3261e;margin:0}
.shell{display:grid;grid-template-columns:320px minmax(0,1fr);grid-template-rows:56px minmax(0,1fr);height:100dvh}
.top{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:0 14px;background:#121212;color:#eae7e0}
.top select{background:#2b2924;color:#fff;border:0;border-radius:5px;padding:8px 10px;min-width:150px}
.devices{display:flex;gap:2px;background:#2b2924;border-radius:6px;padding:3px}.devices button{background:none;border:0;color:#a6a29a;padding:5px 8px;border-radius:4px;display:grid}.devices .on{background:#121212;color:#dbb87e}
.status{margin-left:auto;font-size:12px;color:#c8c2b6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.icon-btn{display:grid;place-items:center;width:36px;height:36px;border-radius:6px;border:0;background:none;color:#eae7e0}.icon-btn:disabled{opacity:.35}
.primary{background:#dbb87e;color:#121212;border:0;border-radius:6px;padding:9px 16px;font-weight:600}.primary:disabled{opacity:.45}
.login .primary{background:#25231f;color:#fff}
.secondary{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--bd);background:#fff;border-radius:6px;padding:8px 12px;color:var(--ink)}
.quiet{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:var(--muted-a);padding:6px 0;text-decoration:none}
.danger{color:#a33a2a}
.side{background:#fff;border-right:1px solid var(--bd);overflow:auto;min-height:0}
.tabs{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--bd);position:sticky;top:0;background:#fff;z-index:2}
.tabs button{display:flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;padding:13px 4px;color:var(--muted-a);border-bottom:2px solid transparent}.tabs .on{color:var(--ink);border-color:var(--acc)}
.pane{padding:16px;display:grid;gap:12px}
.hint{color:var(--muted-a);margin:0;line-height:1.5}.small{font-size:11.5px}
.sections{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.sections li{display:flex;align-items:center;gap:4px;border:1px solid var(--bd);border-radius:6px;padding:7px 6px;background:#fff;cursor:pointer}
.sections li.cur{border-color:var(--acc);background:#faf6ee}.sections li.off .name{opacity:.45;text-decoration:line-through}
.sections .grip{color:#b5b2aa;cursor:grab;flex:none}.sections .name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sections button{border:0;background:none;color:var(--muted-a);padding:4px;display:grid;border-radius:4px}.sections button:hover{background:#f1efe9;color:var(--ink)}
.add{display:flex;align-items:center;justify-content:center;gap:6px;border:1px dashed #c3b79f;background:#fcfaf6;border-radius:6px;padding:11px;color:#86652f}
.add-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.add-grid button{border:1px solid var(--bd);background:#fff;border-radius:6px;padding:10px;color:var(--ink)}.add-grid button:hover{border-color:var(--acc)}
.sel-head{display:flex;justify-content:space-between;align-items:center;gap:8px}.sel-head strong{font-size:15px;font-weight:600}
.group{display:grid;gap:10px;padding-top:12px;border-top:1px solid var(--bd)}.group h3{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-a);font-weight:600}
.edz label{display:grid;gap:5px;color:#53524e;font-size:12px}
.pane input:not([type=color]):not([type=range]):not([type=file]),.pane select{width:100%;border:1px solid #d6d4cf;border-radius:5px;padding:8px;background:#fff;color:var(--ink)}
.login input{border:1px solid #d6d4cf;border-radius:5px;padding:10px}
.edz input[type=color]{width:46px;height:32px;border:1px solid #d6d4cf;border-radius:5px;padding:2px;background:#fff}
.edz input[type=range]{width:100%;accent-color:#b28b4d}
.row{display:flex;align-items:end;gap:10px}.row>label{flex:1}.theme label{grid-template-columns:1fr auto;align-items:center}
.seg{display:flex;border:1px solid var(--bd);border-radius:6px;overflow:hidden;width:max-content}.seg button{border:0;background:#fff;padding:7px 12px;display:grid;color:var(--muted-a)}.seg .on{background:#f5eee1;color:#86652f}
.thumb{width:100%;max-height:160px;object-fit:cover;border-radius:6px;background:#eee}
.drop{position:relative;display:flex!important;align-items:center;justify-content:center;gap:8px;border:1px dashed #c3b79f;border-radius:6px;padding:16px;background:#fcfaf6;color:#86652f!important;text-align:center}
.drop input{position:absolute;inset:0;opacity:0;cursor:pointer}
.actions{justify-items:start}
.canvas{min-width:0;min-height:0;overflow:auto;padding:16px;background:#e9e7e2}
.frame{margin:auto;height:100%;background:#000;box-shadow:0 10px 40px rgba(0,0,0,.18);transition:width .25s}
.frame.desktop{width:100%}.frame.tablet{width:820px;max-width:100%}.frame.mobile{width:390px;max-width:100%}
.frame iframe{width:100%;height:100%;border:0;display:block}
@media(max-width:900px){
  .shell{grid-template-columns:1fr;grid-template-rows:auto 52vh minmax(0,1fr);height:100dvh}
  .top{flex-wrap:wrap;padding:8px 10px;gap:8px}.top select{min-width:0;flex:1}.status{order:9;width:100%;margin:0}
  .canvas{grid-row:2;padding:8px}.side{grid-row:3;border-right:0;border-top:1px solid var(--bd)}
}
</style>
