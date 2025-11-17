export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('NuxtIconCss', {
    name: 'NuxtIconCss',
    setup() {
      return () => null
    }
  })
})