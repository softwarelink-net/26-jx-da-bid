/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        archive: {
          navy: '#1e3a8a',
          deep: '#0f172a',
          teal: '#0d9488',
          cyan: '#0369a1',
          sky: '#38bdf8',
          mist: '#f0f9ff',
        },
      },
      fontFamily: {
        display: ['"Noto Sans SC"', '"Source Han Sans SC"', 'system-ui', 'sans-serif'],
        body: ['"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 8px 32px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
}
