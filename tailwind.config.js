/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Anthropic cream branding
        primary: '#cc785c',       // Coral — CTA accent
        'primary-active': '#a9583e',
        canvas: '#faf9f5',        // Cream background
        ink: '#141413',           // Headline / primary text
        'body-strong': '#252523',
        body: '#3d3d3a',
        muted: '#6c6a64',
        'muted-soft': '#8e8b82',
        'surface-card': '#efe9de', // Feature cards
        'surface-soft': '#f5f0e8',
        'surface-cream-strong': '#e8e0d2',
        'surface-dark': '#181715', // Dark mockup cards
        'surface-dark-elevated': '#252320',
        'hairline': '#e6dfd8',
      },
      fontFamily: {
        display: ['"Noto Serif SC"', '"Songti SC"', '"SimSun"', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
