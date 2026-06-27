/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neon violet/fuchsia accent used throughout the dark UI.
        brand: {
          50: '#f3f1ff',
          100: '#ede9ff',
          200: '#d9d2ff',
          300: '#b9a8ff',
          400: '#9b79ff',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,92,246,0.4), 0 8px 30px -4px rgba(139,92,246,0.45)',
        'glow-lg': '0 0 0 1px rgba(139,92,246,0.35), 0 20px 60px -10px rgba(139,92,246,0.5)',
      },
      backgroundImage: {
        'grid-glow':
          'radial-gradient(circle at 20% 20%, rgba(139,92,246,0.25), transparent 40%), radial-gradient(circle at 80% 0%, rgba(217,70,239,0.18), transparent 40%)',
      },
    },
  },
  plugins: [],
}
