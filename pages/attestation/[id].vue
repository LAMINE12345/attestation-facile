<template>
  <section class="container attestation stack-16" v-if="template">
    <h1>{{ template.title }}</h1>
    <p class="hint">Renseignez vos informations, relisez, puis exportez un PDF prêt à envoyer.</p>

    <form @submit.prevent="onSubmit" class="form">
      <div class="steps-head" :class="{ tight: step === totalSteps }">Étape {{ step }} / {{ totalSteps }}</div>
      <Transition name="step" mode="out-in">
        <div :key="step">
          <div v-for="field in displayedFields" :key="field.name" class="row">
            <label :for="field.name">{{ field.label }}</label>

            <input v-if="field.type === 'text' || field.type === 'date'" :id="field.name" :type="field.type" v-model="form[field.name]" :required="!!field.required" @blur="validateField(field)" />

            <textarea v-else-if="field.type === 'textarea'" :id="field.name" v-model="form[field.name]" :placeholder="field.placeholder" :required="!!field.required" @blur="validateField(field)" />

            <select v-else-if="field.type === 'select'" :id="field.name" v-model="form[field.name]" :required="!!field.required" @change="validateField(field)">
              <option v-for="opt in field.options || []" :key="opt" :value="opt">{{ opt }}</option>
            </select>

            <p v-if="errors[field.name]" class="error">{{ errors[field.name] }}</p>
          </div>
        </div>
      </Transition>

      <div class="step-actions" :class="{ tight: step === totalSteps }">
        <button type="button" class="btn" @click="prevStep" v-if="step > 1">
          <Icon :icon="mdiArrowLeft" width="16" />
          Précédent
        </button>
        <button v-if="step === 1" type="button" class="btn" @click="goBack">
          <Icon :icon="mdiArrowLeft" width="16" />
          Précédent
        </button>
        <button v-if="step < totalSteps" type="button" class="btn" @click="nextStep">
          Suivant
          <Icon :icon="mdiArrowRight" width="16" />
        </button>
      </div>

      

    </form>
  </section>

  <section v-else>
    <p>Attestation introuvable.</p>
    <NuxtLink to="/">Retour à l’accueil</NuxtLink>
  </section>

  <section class="container" v-if="step === totalSteps">
    <div class="final-step-grid">
      <div class="card sig-block section stack-16">
        <h3>Signature manuscrite (optionnelle)</h3>
        <p class="hint">Dessinez votre signature ou importez une image.</p>

        <div class="sig-tools">
          <button type="button" class="btn" @click="clearSignature">
            <Icon :icon="mdiEraser" width="16" />
            Effacer
          </button>
          <button type="button" class="btn btn--lg" @click="generatePdf">Générer le PDF</button>
        </div>

        <div class="sig-canvas-wrap">
          <canvas
            ref="sigCanvas"
            class="sig-canvas"
            @mousedown="startDraw"
            @mousemove="draw"
            @mouseup="endDraw"
            @mouseleave="endDraw"
            @touchstart.prevent="startDrawTouch"
            @touchmove.prevent="drawTouch"
            @touchend.prevent="endDraw"
          ></canvas>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { getAttestationById } from '~/types/attestations'
import { ref, onMounted, onUnmounted, watch, computed, nextTick } from 'vue'
import { generateAttestationPdf } from '~/composables/usePdf'
import { useRuntimeConfig, useRequestURL, navigateTo } from '#app'
import { Icon } from '@iconify/vue'
import mdiArrowLeft from '@iconify-icons/mdi/arrow-left'
import mdiArrowRight from '@iconify-icons/mdi/arrow-right'
import mdiEraser from '@iconify-icons/mdi/eraser'

const route = useRoute()
const router = useRouter()
const id = route.params.id
const template = getAttestationById(id)

const runtime = useRuntimeConfig()
const reqUrl = useRequestURL()
const siteOrigin = computed(() => (runtime.public.siteUrl || reqUrl.origin))
const canonicalUrl = computed(() => siteOrigin.value + reqUrl.pathname + reqUrl.search)
useHead({
  title: template ? template.title : 'Attestation',
  meta: [
    { name: 'description', content: 'Remplissez vos informations, signez et exportez un PDF clair et professionnel.' },
    { property: 'og:title', content: template ? template.title : 'Attestation' },
    { property: 'og:description', content: 'Remplissez vos informations, signez et exportez un PDF clair et professionnel.' },
    { property: 'og:url', content: canonicalUrl.value }
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    { rel: 'alternate', hreflang: 'fr-FR', href: canonicalUrl.value }
  ],
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Catégories', item: siteOrigin.value + '/' },
          template && template.category ? { '@type': 'ListItem', position: 2, name: template.category, item: siteOrigin.value + '/category/' + template.category } : null,
          { '@type': 'ListItem', position: 3, name: template ? template.title : 'Attestation', item: canonicalUrl.value }
        ].filter(Boolean)
      })
    }
  ]
})

const form = reactive({})
const step = ref(1)
const commonFieldNames = ['fullName','address','signPlace','signDate']
const hasSpecificFields = computed(() => !!template && template.fields.some(f => !commonFieldNames.includes(f.name)))
const totalSteps = computed(() => (hasSpecificFields.value ? 2 : 1) + 1)
const displayedFields = computed(() => {
  if (!template) return []
  if (step.value === 1) return template.fields.filter(f => commonFieldNames.includes(f.name))
  if (hasSpecificFields.value && step.value === 2) return template.fields.filter(f => !commonFieldNames.includes(f.name))
  return []
})
const errors = reactive({})
function validateField(field){
  const v = form[field.name]
  errors[field.name] = (field.required && (!v || String(v).trim() === '')) ? 'Champ requis' : ''
}
function validateStep(){
  for (const f of displayedFields.value) validateField(f)
  return displayedFields.value.every(f => !errors[f.name])
}
function nextStep(){ if (step.value < totalSteps.value) { if (validateStep()) step.value++ } }
function prevStep(){ if (step.value > 1) step.value-- }
function goBack(){
  if (typeof window !== 'undefined' && window.history.length > 1) {
    router.back()
  } else {
    const target = (template && template.category) ? ('/category/' + template.category) : '/'
    navigateTo(target)
  }
}
if (template) {
  for (const f of template.fields) {
    form[f.name] = f.type === 'checkbox' ? false : ''
  }
}
const saveKey = computed(() => `attest-form-${id}`)
let saveTimer
function loadSaved(){ try { const v = JSON.parse(localStorage.getItem(saveKey.value) || '{}'); if (v && typeof v === 'object') { for (const k of Object.keys(v)) { if (k in form) form[k] = v[k] } } } catch {} }
function scheduleSave(){ if (saveTimer) clearTimeout(saveTimer); saveTimer = setTimeout(() => { localStorage.setItem(saveKey.value, JSON.stringify(form)) }, 200) }



// Options PDF supprimées

function onSubmit() {
  if (!template) return
  generateAttestationPdf(template, form)
}

// Signature pad state
const sigCanvas = ref(null)
const signatureDataUrl = ref('')
let ctx
let isDrawing = false
let cssW = 500
let cssH = 140
let dpr = 1
let debounceTimer
const initializedCanvas = ref(false)
function measureSigSize(){
  const wrap = document.querySelector('.sig-canvas-wrap')
  const max = 500
  const min = 280
  const w = Math.min(max, Math.max(min, wrap ? wrap.clientWidth - 20 : max))
  cssW = w
  cssH = Math.round(w * 0.28)
}
async function initSigCanvas(){
  const canvas = sigCanvas.value
  if (!canvas) return
  measureSigSize()
  dpr = window.devicePixelRatio || 1
  canvas.width = cssW * dpr
  canvas.height = cssH * dpr
  canvas.style.width = cssW + 'px'
  canvas.style.height = cssH + 'px'
  ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#000000'
  initializedCanvas.value = true
}

onMounted(() => {
  loadSaved()
  watch(form, () => { scheduleSave() }, { deep: true })
  const handleResize = () => {
    if (step.value === totalSteps.value) initSigCanvas()
  }
  window.addEventListener('resize', handleResize)
  onUnmounted(() => { window.removeEventListener('resize', handleResize) })
})
watch(step, async (newVal) => {
  if (newVal === totalSteps.value && !initializedCanvas.value) {
    await nextTick()
    await initSigCanvas()
  }
})

function getPos(e) {
  const canvas = sigCanvas.value
  const rect = canvas.getBoundingClientRect()
  const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX)
  const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY)
  const x = clientX - rect.left
  const y = clientY - rect.top
  return { x, y }
}

function startDraw(e) {
  if (!ctx) return
  isDrawing = true
  const { x, y } = getPos(e)
  ctx.beginPath()
  ctx.moveTo(x, y)
}

// Fonction de dessin sur le canvas (signature en noir, sans ombre)
function draw(e) {
  if (!isDrawing || !ctx) return
  const { x, y } = getPos(e)
  ctx.lineTo(x, y)
  ctx.stroke()
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { updateSignatureDataUrl() }, 100)
}

function endDraw() {
  if (!ctx) return
  isDrawing = false
  updateSignatureDataUrl()
}

function updateSignatureDataUrl() {
  const src = sigCanvas.value
  if (!src) return
  // Export sur fond blanc pour éviter la transparence
  const exportCanvas = document.createElement('canvas')
  exportCanvas.width = src.width
  exportCanvas.height = src.height
  const ectx = exportCanvas.getContext('2d')
  ectx.fillStyle = '#ffffff'
  ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height)
  ectx.drawImage(src, 0, 0)
  
  signatureDataUrl.value = exportCanvas.toDataURL('image/png')
  // Export en PNG (transparent), le fond de la page PDF est blanc
  // signatureDataUrl.value = canvas.toDataURL('image/png')
}

function startDrawTouch(e) { startDraw(e) }
function drawTouch(e) { draw(e) }

function clearSignature() {
  const canvas = sigCanvas.value
  if (!canvas || !ctx) return
  ctx.clearRect(0, 0, cssW, cssH)
  signatureDataUrl.value = ''
}


// Génération PDF (inclure la signature)
async function generatePdf() {
  await generateAttestationPdf(template, {
    ...form,
    signatureImage: signatureDataUrl.value,
  })
}

// (prévisualisation supprimée)

</script>

<style scoped>
.attestation { display: grid; gap: 16px; }
.attestation h1 { margin: 0; font-size: 32px; text-align: center; }
.hint { color: var(--muted); margin: 0 auto; text-align: center; max-width: 60ch; }
@media (max-width: 640px) {
  .hint { max-width: 52ch; }
}
.form { display: grid; gap: var(--space-4); max-width: 720px; width: 100%; margin: var(--space-1) auto 0; }
.row { display: grid; gap: var(--space-2); grid-template-columns: 1fr; align-items: center; margin-bottom: var(--space-3); }
.row:last-child { margin-bottom: 0; }
label { color: var(--text); }
.steps-head { color: var(--muted); margin-bottom: 8px; }
.steps-head.tight { margin-bottom: 2px; }
.step-actions { display:flex; align-items: center; justify-content: space-between; margin-top: var(--space-3); gap: var(--space-2);}
.step-actions .btn { justify-content: center; text-align: center; }
.step-actions.tight { margin-top: var(--space-1); gap: var(--space-1); }
.step-actions .btn { transition: color .15s ease, text-decoration-color .15s ease; }
.step-actions .btn:hover { color: var(--accent); text-decoration: underline; }
.step-actions .btn:hover svg { color: var(--accent); }
.error { color: #ef4444; font-size: 12px; margin: 0; }

input, textarea, select {
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  background: var(--glass-bg);
  backdrop-filter: saturate(140%) blur(8px);
  color: var(--text);
  transition: border-color .15s ease, box-shadow .15s ease;
  width: 100%;
}
textarea { min-height: 120px; }
input::placeholder, textarea::placeholder { color: var(--muted); }
input:focus, textarea:focus, select:focus {
  border-color: var(--accent-2);
  box-shadow: var(--ring);
  outline: none;
  outline-offset: 0;
}
input:focus-visible, textarea:focus-visible, select:focus-visible { outline: none; }



.checkbox { display: inline-flex; gap: 8px; align-items: center; }

/* Signature block styles */
.sig-block { display: grid; gap: var(--space-2); padding: var(--space-3); margin-top: var(--space-3); }
.sig-tools { display: grid; grid-template-columns: 1fr 1fr; gap: 8px;  }
.sig-tools .btn { width: 100%; }
.sig-tools .btn { transition: color .15s ease, text-decoration-color .15s ease; }
.sig-tools .btn:hover { color: var(--accent); text-decoration: underline; }
.sig-tools .btn:hover svg { color: var(--accent); }
.sig-canvas-wrap {
  padding: var(--space-2);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  background: var(--glass-bg);
  backdrop-filter: saturate(140%) blur(10px);
}
.sig-canvas {
  display: block;
  width: 100%;
  max-width: 500px;
  cursor: crosshair;
  background-color: #FFFFFF;
}

/* Aperçu signature */
.sig-preview-wrap { margin-top: 10px; }
.sig-preview {
  display: block;
  width: 300px;
  height: auto;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #FFFFFF;
}

.step-enter-active,
.step-leave-active { transition: opacity .32s cubic-bezier(.2,.8,.2,1), transform .32s cubic-bezier(.2,.8,.2,1); }
.step-enter-from { opacity: 0; transform: translateX(32px); }
.step-leave-to { opacity: 0; transform: translateX(-32px); }

@media (prefers-reduced-motion: reduce) {
  .step-enter-active,
  .step-leave-active { transition: none; }
  .step-enter-from,
  .step-leave-to { transform: none; }
}

/* Cadre d’aperçu intégré */
.final-step-grid { display: block; }
.sig-block { height: auto; width: 100%; }
@media (max-width: 980px) {
  .sig-tools .btn { min-height: 44px; }
}

@media (max-width: 980px) {
  .final-step-grid { display: block; }
  .sig-tools { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .sig-tools .btn { width: 100%; min-height: 44px; }
}

@media (min-width: 640px) {
  .row { grid-template-columns: 220px 1fr; }
}

@media (max-width: 640px) {
  .step-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .step-actions .btn { width: 100%; min-height: 44px; }
}

@media (max-width: 380px) {
  .step-actions { grid-template-columns: 1fr; }
}
</style>