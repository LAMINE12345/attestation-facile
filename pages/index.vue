<template>
  <section class="container categories">
    <div class="hero stack-12">
      <h1>Catégories d’attestations</h1>
      <p>Parcourez les catégories ou recherchez l’attestation dont vous avez besoin.</p>
    </div>

    <div class="search-wrap card">
      <input v-model="query" type="text" placeholder="Rechercher une attestation…" class="search" aria-label="Recherche globale" />
    </div>

    <div v-if="!hasQuery" class="grid">
      <NuxtLink
        v-for="cat in allCats"
        :key="cat"
        :to="`/category/${cat}`"
        class="card link-card"
      >
        <div class="card-inner">
          <div class="icon">
            <Icon :icon="iconMap[cat] || mdiCash" width="22" />
          </div>
          <div class="info">
            <h2 class="cat">{{ labels[cat] }}</h2>
            <p class="desc">{{ descriptions[cat] }}</p>
          </div>
          <div class="count">{{ grouped[cat]?.length || 0 }} attestations</div>
        </div>
      </NuxtLink>
    </div>

    <div v-else class="results card section stack-16">
      <div class="results-head">
        <h2>Résultats</h2>
        <p class="hint">{{ filteredAttestations.length }} attestation(s) trouvée(s)</p>
      </div>
      <ul class="list">
        <li v-for="item in pagedAttestations" :key="item.id" class="list-item">
          <NuxtLink :to="`/attestation/${item.id}`" class="result-link">
            <span class="badge">
              <Icon :icon="iconMap[item.category] || mdiCash" width="16" />
              {{ labels[item.category] }}
            </span>
            <span class="title">{{ shortTitle(item.title) }}</span>
            <span class="right">
              <span v-if="item.isNew" class="chip-new">Nouveau</span>
              <span class="cta">Créer le PDF →</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
      <div class="pager">
        <button class="btn btn--sm" @click="prevPage" :disabled="page === 1">Précédent</button>
        <span class="page-info">Page {{ page }} / {{ totalPages }}</span>
        <button class="btn btn--sm" @click="nextPage" :disabled="page >= totalPages">Suivant</button>
      </div>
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
import mdiCardAccountDetails from '@iconify-icons/mdi/card-account-details'
import mdiCash from '@iconify-icons/mdi/cash'
import { ATTESTATIONS, groupByCategory } from '~/types/attestations'

const labels = {
  domicile: 'Domicile / logement',
  familiale: 'Familiales',
  administrative: 'Administratives et générales',
  financiere: 'Financières',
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
  professionnelle: 'Professionnelles',
}
const descriptions = {
  domicile: 'Attestations liées au domicile et au logement.',
  familiale: 'Attestations familiales et parentales.',
  administrative: 'Attestations administratives et générales.',
  financiere: 'Attestations financières et ressources.',
  scolaire: 'Attestations scolaires et universitaires.',
  immobilier: 'Attestations immobilières (visite, clés, travaux, sinistre).',
  voyage: 'Attestations de séjour, invitation et déplacements.',
  sante: 'Attestations médicales et hospitalisation.',
  justice: 'Attestations judiciaires et audiences.',
  banque: 'Attestations bancaires (virement, fermeture, domiciliation).',
  assurance: 'Attestations d’assurance (déclaration, remboursement, souscription).',
  association: 'Attestations associatives (adhésion, bénévolat, évènements).',
  entreprise: 'Attestations d’entreprise (siège social, représentation, mission).',
  animaux: 'Attestations liées aux animaux (détention, cession, identification).',
  professionnelle: 'Attestations d’emploi et de contrat.',
}

const iconMap = {
  domicile: mdiHome,
  familiale: mdiAccountGroup,
  administrative: mdiBriefcase,
  financiere: mdiCurrencyEur,
  scolaire: mdiSchool,
  immobilier: mdiOfficeBuilding,
  voyage: mdiAirplane,
  sante: mdiStethoscope,
  justice: mdiScaleBalance,
  banque: mdiBank,
  assurance: mdiShieldCheck,
  association: mdiHandshake,
  entreprise: mdiFactory,
  animaux: mdiPaw,
  professionnelle: mdiCardAccountDetails
}
const query = ref('')
const hasQuery = computed(() => query.value.trim().length > 0)
const page = ref(1)
const pageSize = ref(10)

const grouped = groupByCategory(ATTESTATIONS)
const allCats = Object.keys(grouped)

function shortTitle(t){
  if(!t) return ''
  const res = t.replace(/^[Aa]ttestation\s+(de|d’|d'|du|des|de la|de l’|de l')\s*/,'')
  return res.charAt(0).toUpperCase() + res.slice(1)
}

const filteredAttestations = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const base = ATTESTATIONS.filter(i => i.title.toLowerCase().includes(q) || i.id.toLowerCase().includes(q))
  page.value = 1
  return base
})
const totalPages = computed(() => Math.max(1, Math.ceil(filteredAttestations.value.length / pageSize.value)))
const pagedAttestations = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredAttestations.value.slice(start, start + pageSize.value)
})
function prevPage(){ if (page.value > 1) page.value-- }
function nextPage(){ if (page.value < totalPages.value) page.value++ }
onMounted(() => {
  gsap.from('.link-card .card-inner', {
    y: 16,
    opacity: 0,
    duration: 0.6,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform'
  })
  gsap.from('.result-link', {
    y: 12,
    opacity: 0,
    duration: 0.45,
    stagger: 0.05,
    ease: 'power3.out',
    clearProps: 'transform'
  })

  const attachHover = (selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.style.willChange = 'box-shadow'
      el.addEventListener('mouseenter', () => {
        gsap.to(el, { duration: 0.2, boxShadow: '0 10px 24px rgba(164,93,93,0.22)', ease: 'power3.out' })
      })
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { duration: 0.2, boxShadow: 'none', ease: 'power3.out' })
      })
    })
  }
  attachHover('.result-link')
  attachHover('.link-card .card-inner')
})

const route = useRoute()
const runtime = useRuntimeConfig()
const reqUrl = useRequestURL()
const canonicalUrl = computed(() => (runtime.public.siteUrl || reqUrl.origin) + reqUrl.pathname + reqUrl.search)
useHead({
  title: 'Catégories d’attestations',
  meta: [
    { name: 'description', content: 'Parcourez les catégories et trouvez l’attestation adaptée.' },
    { property: 'og:title', content: 'Catégories d’attestations' },
    { property: 'og:description', content: 'Parcourez les catégories et trouvez l’attestation adaptée.' },
    { property: 'og:url', content: canonicalUrl.value }
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl.value },
    { rel: 'alternate', hreflang: 'fr-FR', href: canonicalUrl.value }
  ]
})
</script>

<style scoped>
.categories .hero { display: grid; gap: 8px; margin-bottom: 16px; justify-content: center;align-items: center;justify-items: center; }
.categories .hero h1 { margin-bottom: 8px; }
.categories h1 { margin: 0; font-size: 32px; letter-spacing: .2px; text-align: center; }
.categories p { margin: 0 auto; color: var(--muted); text-align: center; max-width: 60ch; }
@media (max-width: 640px) {
  .categories p { max-width: 52ch; }
}

/* Barre de recherche */
.search-wrap { padding: 14px; margin-bottom: 18px; }
.search {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #FFFFFF;
  color: var(--text);
  outline: none;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.search::placeholder { color: var(--muted); }
.search:focus {
  border-color: var(--accent-2);
  box-shadow: var(--ring);
}

/* Grille de catégories */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 32px;
}
.link-card { border-radius: 16px; overflow: hidden; }
.link-card .card-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 50px;
  padding: 0 16px;
}
.link-card .icon { color: var(--accent); }
.link-card .icon svg { filter: drop-shadow(0 2px 8px rgba(124,154,255,0.25)); }
.link-card .cat { margin: 0; font-size: 16px; }
.link-card .desc { display: none; }
.link-card .count { display: none; }

/* Résultats */
.results { padding: 14px 16px; 
  --rows-desktop: 10; --row-height-desktop: 56px; --gap-desktop: 10px;
  --rows-tablet: 10; --row-height-tablet: 60px; --gap-tablet: 10px;
  --rows-mobile: 10; --row-height-mobile: 56px; --gap-mobile: 10px;
  --rows-small: 10; --row-height-small: 52px; --gap-small: 10px;
}
.results-head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px; }
.results h2 { margin: 0; font-size: 20px; }
.hint { margin: 0; color: var(--muted); }

.list { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; align-content: start; }
.list { grid-auto-rows: var(--row-height-desktop); min-height: calc(var(--rows-desktop) * var(--row-height-desktop) + (var(--rows-desktop) - 1) * var(--gap-desktop)); }
.list-item { margin: 0; }
.result-link {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--glass-border);
  border-radius: 14px;
  background: var(--glass-bg);
  backdrop-filter: saturate(140%) blur(10px);
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
  height: 100%;
}
.title { flex: 1; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; }
.chip-new {
  color: var(--text);
  font-weight: 700;
  font-size: 12px;
  padding: 4px 8px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: rgba(255, 192, 105, 0.28);
}
.cta {
  display: inline-flex;
  align-items: center;
  font-size: 13px;
  color: var(--text);
  opacity: 0.9;
  margin-left: 12px;
  transition: color .15s ease, transform .15s ease, text-decoration-color .15s ease;
}
.right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.pager { display:flex; gap:10px; align-items:center; justify-content:flex-end; margin-top:16px; }
.page-info { color: var(--muted); }
.result-link:hover {
  border-color: var(--accent-2);
  box-shadow: var(--glow), var(--ring);
  background: var(--glass-bg);
}
.result-link:hover .cta { color: var(--accent); text-decoration: underline; }
.badge {
  display: inline-flex; gap: 6px; align-items: center;
  padding: 4px 8px;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass-bg);
  backdrop-filter: saturate(140%) blur(8px);
  color: var(--muted);
  font-size: 12px;
  transition: box-shadow .15s ease, border-color .15s ease, background .15s ease;
}
.badge:hover { box-shadow: var(--glow); border-color: var(--accent-2); }

@media (max-width: 640px) {
  .grid { grid-template-columns: 1fr; }
}

@media (max-width: 980px) {
  .grid { grid-template-columns: repeat(1, 1fr); }
  .link-card .cat { font-size: 17px; }
  .link-card .card-inner { height: 64px; }
  .list { grid-auto-rows: var(--row-height-tablet); min-height: calc(var(--rows-tablet) * var(--row-height-tablet) + (var(--rows-tablet) - 1) * var(--gap-tablet)); }
}

@media (max-width: 640px) {
  .grid { gap: 14px; }
  .link-card .card-inner { height: 60px; padding: 0 14px; gap: 11px; }
  .link-card .icon { font-size: 20px; }
  .link-card .cat { font-size: 17px; }
  .result-link { padding: 11px 12px; }
  .list { grid-auto-rows: var(--row-height-mobile); min-height: calc(var(--rows-mobile) * var(--row-height-mobile) + (var(--rows-mobile) - 1) * var(--gap-mobile)); }
  .cta { font-size: 12px; margin-left: 8px; }
  .chip-new { font-size: 11px; padding: 3px 7px; }
  .pager { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; }
  .pager .btn { min-height: 40px; }
}

@media (max-width: 360px) {
  .grid { gap: 12px; }
  .link-card .card-inner { height: 56px; padding: 0 12px; gap: 10px; }
  .link-card .icon { font-size: 18px; }
  .link-card .cat { font-size: 16px; }
  .result-link { padding: 10px 12px; }
  .badge { font-size: 11px; }
  .list { grid-auto-rows: var(--row-height-small); min-height: calc(var(--rows-small) * var(--row-height-small) + (var(--rows-small) - 1) * var(--gap-small)); }
  .cta { font-size: 11px; margin-left: 6px; }
  .chip-new { font-size: 10px; padding: 3px 6px; }
}
</style>

