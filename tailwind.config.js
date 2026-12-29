/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF6',
          100: '#FAF6EE',
          200: '#F4EDE0',
          300: '#EAE0CE',
          400: '#DDD0BA',
        },
        ink: {
          DEFAULT: '#172B3A',
          soft: '#354856',
          muted: '#61717E',
          subtle: '#8A96A0',
        },
        peach: {
          50: '#FDF3EC',
          100: '#FBEADF',
          200: '#F3D2BE',
          300: '#E8A885',
          400: '#D9855C',
          500: '#C96B4B',
          600: '#A95336',
        },
        sage: {
          50: '#F1F6F4',
          100: '#E5EFEA',
          200: '#C7DDD3',
          300: '#9BBFAF',
          400: '#6E9B8F',
          500: '#497A6E',
          600: '#255B5A',
          700: '#1D4746',
        },
        ochre: {
          50: '#FCF6E9',
          100: '#F6EBD4',
          200: '#EAD3A1',
          300: '#DDB668',
          400: '#D8A14A',
          500: '#BA832D',
        },
        slateb: {
          50: '#F1F5F8',
          100: '#E5ECF2',
          200: '#C3D3E1',
          400: '#7291B0',
          600: '#4A6885',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Telugu"', 'system-ui', 'sans-serif'],
        display: ['"DM Sans"', '"Plus Jakarta Sans"', '"Noto Sans Telugu"', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(23, 43, 58, 0.08)',
        card: '0 2px 12px -4px rgba(23, 43, 58, 0.06), 0 1px 3px rgba(23, 43, 58, 0.04)',
        sticker: '0 10px 26px -10px rgba(23, 43, 58, 0.14)',
        lift: '0 16px 36px -14px rgba(23, 43, 58, 0.14)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        floatAlt: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-5px) rotate(0.6deg)' },
        },
        waveBar: {
          '0%, 100%': { transform: 'scaleY(0.55)' },
          '50%': { transform: 'scaleY(1.15)' },
        },
        pulseRing: {
          '0%': { opacity: '0.2', transform: 'translateX(0px) scale(0.92)' },
          '50%': { opacity: '0.95', transform: 'translateX(3px) scale(1.04)' },
          '100%': { opacity: '0.2', transform: 'translateX(0px) scale(0.92)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        gentleSway: {
          '0%, 100%': { transform: 'rotate(-1.2deg)' },
          '50%': { transform: 'rotate(1.2deg)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 5.5s ease-in-out infinite',
        'float-alt': 'floatAlt 6.8s ease-in-out infinite',
        'float-delayed': 'floatSlow 6.2s ease-in-out 1.2s infinite',
        'wave-bar': 'waveBar 1.8s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2.6s ease-in-out infinite',
        'fade-up': 'fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'gentle-sway': 'gentleSway 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
