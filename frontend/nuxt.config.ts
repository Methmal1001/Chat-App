// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  // Phase 1 is a pure client-side prototype: all state lives in the browser
  // (mock auth, dummy data, localStorage). SSR is re-enabled in Phase 2
  // when real APIs back the data.
  ssr: false,

  // Keep the classic root-level folders (components/, pages/, data/ …)
  srcDir: '.',

  devtools: { enabled: false },

  modules: ['@nuxtjs/tailwindcss'],

  css: ['~/assets/css/main.css'],

  tailwindcss: {
    cssPath: false, // we import our own main.css above
    configPath: 'tailwind.config.ts',
  },

  components: [
    { path: '~/components', pathPrefix: false },
  ],

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Gappora – Share the buzz. Find your people.',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Gappora is a social gossip and community chat platform. Share the buzz. Find your people.' },
        { name: 'theme-color', content: '#6C4DFF' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700;800&display=swap',
        },
      ],
      script: [
        // Apply the saved theme before first paint to avoid a light/dark flash
        {
          innerHTML:
            "try{var t=localStorage.getItem('gappora:theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
        },
      ],
    },
  },

  typescript: { strict: true },
})
