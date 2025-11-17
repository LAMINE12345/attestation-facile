<template>
  <div class="app">
    <NuxtPage />
  </div>
</template>

<script setup>
useHead({})
</script>

<style>
:root {
  --bg: #EFEFEF;
  --bg-2: #F7F7F7;
  --surface: #FFFFFF;
  --text: #4A403A;
  --muted: #6F645D;
  --border: #D9D9D9;
  --accent: #A45D5D;
  --accent-2: #FFC069;
  --radius: 14px;
  --shadow: 0 10px 24px rgba(74, 64, 58, 0.10);
  --glow: 0 8px 24px rgba(164, 93, 93, 0.22);
  --ring: 0 0 0 6px rgba(255, 192, 105, 0.18);
  --glass-bg: rgba(255, 255, 255, 0.70);
  --glass-border: rgba(74, 64, 58, 0.14);

  --phi: 1.618;
  --space-1: 8px;
  --space-2: calc(var(--space-1) * var(--phi));
  --space-3: calc(var(--space-2) * var(--phi));
  --space-4: calc(var(--space-3) * var(--phi));
  --font-h1: calc(20px * var(--phi));
  --font-h2: calc(14px * var(--phi));
  --font-h3: calc(12px * var(--phi));

  --rows-desktop: 4;
  --row-height-desktop: 64px;
  --gap-desktop: 12px;
  --rows-tablet: 6;
  --row-height-tablet: 60px;
  --gap-tablet: 12px;
  --rows-mobile: 12;
  --row-height-mobile: 56px;
  --gap-mobile: 12px;
  --rows-small: 12;
  --row-height-small: 52px;
  --gap-small: 10px;
}

/* Base */
* { box-sizing: border-box; }
html, body, #__nuxt { height: 100%; }
body {
  margin: 0;
  color: var(--text);
  background: var(--bg);
  font-family: 'Lato', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Helvetica Neue', Arial;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app {
  min-height: 100%;
  display: grid;
  align-content: center;
}

.page-enter-active,
.page-leave-active { transition: opacity .28s ease; }
.page-enter-from { opacity: 0; }
.page-leave-to { opacity: 0; }

@media (max-width: 640px) {
  .page-enter-active,
  .page-leave-active { transition: opacity .22s ease; }
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active { transition: none; }
  .page-enter-from,
  .page-leave-to { transform: none; }
}

/* Container */
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-2) var(--space-3);
}

/* Cards + interactions */
.card {
  background: var(--glass-bg);
  backdrop-filter: saturate(140%) blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease, background .15s ease;
}
.card:hover {
  box-shadow: var(--glow);
  border-color: var(--accent-2);
  background: var(--glass-bg);
}

/* Boutons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: var(--accent);
  color: var(--text);
  cursor: pointer;
  text-decoration: none;
  transition: background-color .15s ease, transform .15s ease, box-shadow .15s ease, color .15s ease, text-decoration-color .15s ease, gap .15s ease;
}
.btn svg { transition: color .15s ease, transform .15s ease; }
.btn:hover {
  transform: translateY(-1px);
  box-shadow: var(--glow);
  background: var(--accent-2);
  text-decoration: underline;
  gap: 10px;
}
.btn:hover svg { color: var(--accent); transform: translateX(1px); }

.btn:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

@media (max-width: 640px) {
  .btn { padding: 8px 12px; border-radius: 10px; }
}

a { color: inherit; text-decoration: none; }

h1, h2, h3 {
  font-family: 'Montserrat', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Helvetica Neue', Arial;
  font-weight: 700;
}

h1 { font-size: var(--font-h1); line-height: 1.25; margin: 0; font-weight: 700; letter-spacing: 0.3px; }
h2 { font-size: var(--font-h2); line-height: 1.3; margin: 0; font-weight: 700; letter-spacing: 0.2px; }
h3 { font-size: var(--font-h3); line-height: 1.3; margin: 0; font-weight: 700; }

p { line-height: 1.6; margin: 0; }
small { color: var(--muted); font-size: 12px; }
label { color: var(--text); font-weight: 600; }

.stack-8 { display: grid; gap: var(--space-1); }
.stack-12 { display: grid; gap: var(--space-2); }
.stack-16 { display: grid; gap: var(--space-3); }
.stack-24 { display: grid; gap: var(--space-4); }
.stack-32 { display: grid; gap: calc(var(--space-4) * var(--phi)); }
.section { margin: 24px 0; }
.btn--sm { padding: 8px 12px; border-radius: 10px; }
.btn--lg { padding: 12px 18px; }

.momo-trust-display-regular { font-family: Arvo, sans-serif; font-weight: 400; font-style: normal; }
</style>

