import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  darkMode: 'class',
  content: [
    './components/**/*.{vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.ts',
    './utils/**/*.ts',
    './data/**/*.ts',
    './app.vue',
    './error.vue',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['Sora', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Gappora violet – primary brand colour
        brand: {
          50: '#F3F0FF',
          100: '#E9E3FF',
          200: '#D4C9FF',
          300: '#B5A3FF',
          400: '#9277FF',
          500: '#6C4DFF',
          600: '#5B35F2',
          700: '#4B27D1',
          800: '#3E22A8',
          900: '#331F85',
          950: '#1E1052',
        },
        // Coral – the "buzz" accent
        coral: {
          50: '#FFF1F4',
          100: '#FFE3EA',
          200: '#FFC7D5',
          300: '#FF9DB4',
          400: '#FF6F90',
          500: '#FF4D79',
          600: '#EC2A5F',
          700: '#C71C4C',
        },
        // Zest – rewards / highlights
        zest: {
          50: '#FFF9EB',
          100: '#FFEFC6',
          200: '#FFDF88',
          300: '#FFCA4A',
          400: '#FFB520',
          500: '#F99707',
          600: '#DD7002',
        },
        // Neutral ink scale used for surfaces & text
        ink: {
          50: '#F7F7FB',
          100: '#EFEFF6',
          200: '#E2E2EE',
          300: '#C9C9DA',
          400: '#9C9CB5',
          500: '#71718D',
          600: '#555571',
          700: '#3D3D57',
          800: '#26263A',
          850: '#1C1C2E',
          900: '#141423',
          950: '#0C0C17',
        },
        // Activity classification colours
        tooping: { DEFAULT: '#FF5A36', soft: '#FFE8E1', dark: '#3A1A12' },
        miding: { DEFAULT: '#F5A000', soft: '#FFF3D6', dark: '#352808' },
        looding: { DEFAULT: '#3B9EFF', soft: '#E1F0FF', dark: '#0E2338' },
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #6C4DFF 0%, #B04DFF 50%, #FF4D79 100%)',
        'brand-gradient-soft': 'linear-gradient(135deg, rgba(108,77,255,.12) 0%, rgba(255,77,121,.12) 100%)',
        'zest-gradient': 'linear-gradient(135deg, #FFB520 0%, #FF4D79 100%)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,20,35,.04), 0 4px 16px -4px rgba(20,20,35,.08)',
        lift: '0 2px 4px rgba(20,20,35,.04), 0 12px 32px -8px rgba(20,20,35,.16)',
        glow: '0 8px 30px -6px rgba(108,77,255,.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.9) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'typing': {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '.4' },
          '30%': { transform: 'translateY(-4px)', opacity: '1' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
        'float': {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'wave': {
          '0%,100%': { transform: 'scaleY(.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'pop-in': 'pop-in .28s cubic-bezier(.2,.9,.3,1.2) both',
        'typing': 'typing 1.2s infinite ease-in-out',
        'shimmer': 'shimmer 1.6s infinite',
        'float': 'float 6s ease-in-out infinite',
        'wave': 'wave 1s ease-in-out infinite',
      },
    },
  },
}
