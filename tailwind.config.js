/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        dolan: {
          primary: '#2563EB',
          bright: '#3B82F6',
          sky: '#60A5FA',
          deep: '#1D4ED8',
          arenaDark: '#0B1B4D',
          arenaNight: '#0F172A',
          cyan: '#22D3EE',
          gold: '#FBBF24',
          orange: '#F97316',
          lightBg: '#F4F7FF',
          darkText: '#0F1A3D',
          correct: '#34D399',
          wrong: '#FB7185',
          optA: '#818CF8',
          optB: '#FDBA74',
          optC: '#5EEAD4',
          optD: '#F9A8D4',
        },
      },
      boxShadow: {
        'blue-soft': '0 10px 28px -6px rgba(37, 99, 235, 0.16)',
        'blue-hero': '0 16px 36px -8px rgba(29, 78, 216, 0.38)',
        'arena-neon': '0 0 24px rgba(34, 211, 238, 0.16), 0 10px 30px -10px rgba(0, 0, 0, 0.6)',
        'orange-glow': '0 10px 24px -6px rgba(249, 115, 22, 0.45)',
      },
    },
  },
  plugins: [],
}
