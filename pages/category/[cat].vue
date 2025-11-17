<template>
  <section class="container category">
    <div class="head stack-12">
      <h1>
        <Icon :icon="iconMap[cat] || mdiCash" width="26" />
        {{ labels[cat] }}
      </h1>
      <p class="hint">{{ items.length }} modèles disponibles</p>
    </div>

    

    <ul class="list">
      <li v-for="item in pagedItems" :key="item.id">
        <NuxtLink :to="`/attestation/${item.id}`" class="card item">
          <div class="title">{{ shortTitle(item.title) }}</div>
          <div class="right">
            <div v-if="item.isNew" class="new">Nouveau</div>
            <div class="cta">Créer le PDF →</div>
          </div>
        </NuxtLink>
      </li>
    </ul>

    <div class="pager">
      <button class="btn btn--sm" @click="prevPage" :disabled="page === 1">Précédent</button>
      <span class="page-info">Page {{ page }} / {{ totalPages }}</span>
      <button class="btn btn--sm" @click="nextPage" :disabled="page >= totalPages">Suivant</button>
    </div>

    <div class="actions section">
      <NuxtLink to="/" class="btn">← Retour aux catégories</NuxtLink>
    </div>
  </section>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useRuntimeConfig, useRequestURL } from '#app'
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { gsap } from 'gsap'
import mdiHome from '@iconify-icons/mdi/home'
import mdiAccountGroup from '@iconify-icons/mdi/account-group'
import mdiBriefcase from '@iconify-icons/mdi/briefcase'
import mdiCurrencyEur from '@iconify-icons/mdi/currency-eur'
import mdiCardAccountDetails from '@iconify-icons/mdi/card-account-details'
import mdiSchool from '@iconify-icons/mdi/school'
import mdiOfficeBuilding from '@iconify-icons/mdi/office-building'
import mdiAirplane from '@iconify-icons/mdi/airplane'
import mdiStethoscope from '@iconify-icons/mdi/stethoscope'
import mdiScaleBalance from '@iconify-icons/mdi/scale-balance'
import mdiBank from '@iconify-icons/mdi/bank'
import mdiShieldCheck from '@iconify-icons/mdi/shield-check'
import mdiHandshake from '@iconify-icons/mdi/handshake'
import mdiFactory from '@iconify-icons/mdi/factory'
import mdiPaw from '@iconify-icons/mdi/paw'
import mdiCash from '@iconify-icons/mdi/cash'
import { ATTESTATIONS } from '~/types/attestations'

const route = useRoute()
const cat = route.params.cat

const labels = {
  domicile: 'Domicile / logement',
  familiale: 'Familiales',
  administrative: 'Administratives et générales',
  financiere: 'Financières',
  professionnelle: 'Professionnelles',
  scolaire: 'Scolaires',
  immobilier: 'Immobilier',
  voyage: 'Voyage',
  sante: 'Santé',
  justice: 'Justice',
  banque: 'Banque',
  assurance: 'Assurance',
  association: 'Association',
  entreprise: 'Entreprise',
  animaux: 'Animaux',
}

const iconMap = {
  domicile: mdiHome,
  familiale: mdiAccountGroup,
  administrative: mdiBriefcase,
  financiere: mdiCurrencyEur,
  professionnelle: mdiCardAccountDetails,
  scolaire: mdiSchool,
  immobilier: mdiOfficeBuilding,
  voyage: mdiAirplane,
  sante: mdiStethoscope,
  justice: mdiScaleBalance,
  banque: mdiBank,
  assurance: mdiShieldCheck,
  association: mdiHandshake,
  entreprise: mdiFactory,
  animaux: mdiPaw
}
const items = ATTESTATIONS.filter(a => a.category === cat)
const page = ref(1)
const pageSize = 12
const totalPages = computed(() => Math.max(1, Math.ceil(items.length / pageSize)))
const pagedItems = computed(() => {
  const start = (page.value - 1) * pageSize
  return items.slice(start, start + pageSize)
})
function prevPage(){ if (page.value > 1) page.value-- }
function nextPage(){ if (page.value < totalPages.value) page.value++ }

onMounted(() => {
  gsap.from('.item', {
    y: 12,
    opacity: 0,
    duration: 0.5,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform'
  })

  const attachHover = (selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.style.willChange = 'box-shadow'
      el.addEventListener('mouseenter', () => {
        gsap.to(el, { duration: 0.2, boxShadow: '0 10px 36px rgba(124,154,255,0.28)', ease: 'power3.out' })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { duration: 0.2, boxShadow: 'none', ease: 'power3.out' })
      })
    })
  }
  attachHover('.item')
})

const runtime = useRuntimeConfig()
const reqUrl = useRequestURL()
const canonicalUrl = computed(() => (runtime.public.siteUrl || reqUrl.origin) + reqUrl.pathname + reqUrl.search)
useHead({
  title: labels[cat] + ' – Attestations',
  meta: [
    { name: 'description', content: `Découvrez les attestations de la catégorie ${labels[cat]}.` },
    { property: 'og:title', content: labels[cat] + ' – Attestations' },
    { property: 'og:description', content: `Découvrez les attestations de la catégorie ${labels[cat]}.` },
    { property: 'og:url', content: canonicalUrl.value }
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    { rel: 'alternate', hreflang: 'fr-FR', href: canonicalUrl.value }
  ]
})

function shortTitle(t){
  if(!t) return ''
  const res = t.replace(/^[Aa]ttestation\s+(de|d’|d'|du|des|de la|de l’|de l')\s*/,'')
  return res.charAt(0).toUpperCase() + res.slice(1)
}
</script>

<style scoped>
.category .head { display: grid; gap: 8px; margin-bottom: 16px;justify-content: center;
align-items: center; justify-items: center;
}
.category h1 { margin: 0; font-size: 32px; }
.category h1 { text-align: center; }
.category h1 svg { color: var(--accent); filter: drop-shadow(0 2px 8px rgba(124,154,255,0.25)); }
.hint { margin: 0 auto; color: var(--muted); text-align: center; max-width: 60ch; }
@media (max-width: 640px) {
  .hint { max-width: 52ch; }
}

 

/* Liste cartes */
.list { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
.list { grid-template-columns: repeat(3, 1fr); margin-top: 32px; align-items: stretch; grid-auto-rows: var(--row-height-desktop); align-content: start; min-height: calc(var(--rows-desktop) * var(--row-height-desktop) + (var(--rows-desktop) - 1) * var(--gap-desktop)); }
.item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  height: 64px;
  padding: 12px 24px;
  border-radius: 14px;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  backdrop-filter: saturate(140%) blur(10px);
  transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease, background .15s ease;
  width: 100%;
  box-sizing: border-box;
  }
.title { font-weight: 600; line-height: 1.3; flex: 1; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.new {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  font-size: 12px;
  color: var(--text);
  background: rgba(255, 192, 105, 0.28);
  border: 1px solid var(--glass-border);
  border-radius: 9999px;
}
.cta {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  color: var(--text);
  opacity: 0.9;
  transition: color .15s ease, transform .15s ease, text-decoration-color .15s ease;
}
.item:hover .cta { color: var(--accent); text-decoration: underline; }

.right { margin-left: auto; display: flex; align-items: center; gap: 10px; }

.item:hover { background: var(--glass-bg); box-shadow: var(--glow), var(--ring); border: 1px solid var(--accent-2); }
.item.card:hover { transform: none; }

/* Actions */
.actions { margin-top: 32px; }
.pager { display:flex; gap:10px; align-items:center; justify-content:flex-end; margin-top:16px; }
.page-info { color: var(--muted); }

@media (max-width: 640px) {
  .pager { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; }
  .pager .btn { min-height: 40px; }
}

@media (max-width: 980px) {
  .list { grid-template-columns: repeat(2, 1fr); grid-auto-rows: var(--row-height-tablet); min-height: calc(var(--rows-tablet) * var(--row-height-tablet) + (var(--rows-tablet) - 1) * var(--gap-tablet)); }
  .title { font-size: 16px; }
  .item { height: 60px; }
  .new { font-size: 11px; padding: 4px 8px; }
  .cta { font-size: 12px; }
}
@media (max-width: 640px) {
  .list { grid-template-columns: 1fr; grid-auto-rows: var(--row-height-mobile); min-height: calc(var(--rows-mobile) * var(--row-height-mobile) + (var(--rows-mobile) - 1) * var(--gap-mobile)); }
}

@media (max-width: 640px) {
  .item { height: 56px; padding: 12px 28px; gap: 9px; }
  .title { font-size: 15px; }
  .new { font-size: 11px; }
  .cta { font-size: 12px; }
}

@media (max-width: 360px) {
  .list { gap: 10px; }
  .list { grid-auto-rows: var(--row-height-small); min-height: calc(var(--rows-small) * var(--row-height-small) + (var(--rows-small) - 1) * var(--gap-small)); }
  .item { height: 52px; padding: 12px 20px; gap: 8px; }
  .title { font-size: 14px; }
  .new { font-size: 10px; }
  .cta { font-size: 11px; }
}
</style>