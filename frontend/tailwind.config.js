/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F6FE',
          100: '#E0EDFE',
          200: '#C2DBFD',
          300: '#94C1FC',
          400: '#5F9EFA',
          500: '#2675F5', // Primary blue token
          600: '#1558D6',
          700: '#1043A6',
          800: '#113886',
          900: '#0B1B49', // Dark navy token
          navy: '#0B1B49',
          blue: '#2675F5',
          bg: '#F8FBFF',
          surface: '#FFFFFF',
          muted: '#526482',
          border: '#E2EAF8',
        },
        landing: {
          bg: '#FEFDFB',
          surface: '#FFFFFF',
          deep: '#075D30',
          action: '#078353',
          heading: '#252D31',
          muted: '#53616A',
          soft: '#EAF5EC',
          'soft-icon': '#EFF7F1',
          strip: '#ECF5EE',
          border: '#E5EBE7',
        },
        navy: {
          950: '#1E272B',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans Devanagari',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(11, 27, 73, 0.04), 0 1px 2px 0 rgba(11, 27, 73, 0.02)',
        card: '0 4px 20px -2px rgba(11, 27, 73, 0.05), 0 2px 6px -1px rgba(11, 27, 73, 0.03)',
        'card-hover':
          '0 10px 25px -4px rgba(38, 117, 245, 0.12), 0 4px 10px -2px rgba(11, 27, 73, 0.04)',
        preview: '0 20px 40px -15px rgba(11, 27, 73, 0.12), 0 0 0 1px rgba(226, 234, 248, 0.8)',
        'landing-card':
          '0 6px 24px -6px rgba(20, 46, 32, 0.06), 0 2px 6px -1px rgba(20, 46, 32, 0.03)',
        'landing-card-hover':
          '0 12px 28px -8px rgba(7, 93, 48, 0.11), 0 4px 10px -2px rgba(20, 46, 32, 0.04)',
        'landing-cta': '0 8px 20px -4px rgba(7, 93, 48, 0.28), 0 2px 6px -1px rgba(7, 93, 48, 0.14)',
        'landing-phone':
          '0 28px 50px -14px rgba(16, 36, 26, 0.28), 0 12px 24px -8px rgba(16, 36, 26, 0.14)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
