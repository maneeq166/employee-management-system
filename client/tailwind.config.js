import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui'],
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        ink: {
          900: '#101323',
          800: '#171b2e',
          700: '#1f243b'
        },
        cloud: {
          50: '#f6f8fb',
          100: '#eef2f7',
          200: '#dde5f1',
          300: '#c4d1e5'
        },
        accent: {
          50: '#eef8f3',
          100: '#d8f0e4',
          500: '#2f9c6a'
        },
        gold: {
          100: '#fef3c7',
          500: '#d97706'
        },
        rose: {
          100: '#fee2e2',
          500: '#ef4444'
        }
      },
      boxShadow: {
        soft: '0 12px 30px rgba(16, 19, 35, 0.08)',
        card: '0 10px 24px rgba(16, 19, 35, 0.06)'
      }
    }
  },
  plugins: [forms]
};
