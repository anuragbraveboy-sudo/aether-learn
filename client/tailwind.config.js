/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          deep: '#050505',
          bg: '#0a0a0a',
          glass: 'rgba(20, 20, 20, 0.45)',
        },
        domain: {
          ai: '#8b5cf6',       // Purple
          biology: '#10b981',  // Green
          math: '#3b82f6',     // Blue
          physics: '#f97316',  // Orange
          blockchain: '#eab308', // Gold
          chemistry: '#14b8a6',  // Teal
          history: '#8b4513',    // Brown
          cs: '#6366f1'        // Indigo
        },
        accent: {
          primary: '#e5e5e5',
          secondary: '#a3a3a3',
          subtle: '#262626'
        }
      },
      fontFamily: {
        main: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        panel: '0 4px 24px -2px rgba(0, 0, 0, 0.2)',
      }
    },
  },
  plugins: [],
}
