/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        'fintech-dark': {
          900: '#0f0f23',
          950: '#020617'
        },
        emerald: {
          450: '#34d399',
        },
        gray: {
          850: '#1e1e2e',
          875: '#111827',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'glass': 'glass 0.3s ease-in-out',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
