/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      nav: '900px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        nav: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
        mono: ['"Plus Jakarta Sans"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        appleBg: '#FDF8F5',
        appleSurface: 'rgba(255, 255, 255, 0.85)',
        appleInk: '#1C1538',
        appleSub: '#6E6885',
        appleAccent: '#6366F1',
        appleAccentHover: '#4F46E5',
        appleDeep: '#1C1538',
        appleGold: '#F5B731',
        appleGreen: '#10B981',
        appleCoral: '#F26B5B',
        applePeach: '#FFF2E2',
        appleBlush: '#FCEFF7',
      },
      borderRadius: {
        'apple-card': '24px',
        'apple-surface': '20px',
      },
      boxShadow: {
        'apple-soft': '0 12px 32px -12px rgba(28, 21, 56, 0.1)',
        'apple-float': '0 24px 48px -16px rgba(90, 66, 122, 0.16)',
        'apple-island': '0 12px 36px -8px rgba(28, 21, 56, 0.12)',
      },
    },
  },
  plugins: [],
};
