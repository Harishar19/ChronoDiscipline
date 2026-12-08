/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        appleBg: '#F5F5F7',
        appleSurface: '#FFFFFF',
        appleInk: '#1D1D1F',
        appleSub: '#6E6E73',
        appleAccent: '#0071E3',
        appleAccentHover: '#0062C4',
      },
      boxShadow: {
        'apple-soft': '0 12px 32px -12px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.03)',
        'apple-float': '0 24px 48px -16px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(15, 23, 42, 0.05)',
        'apple-island': '0 12px 36px -8px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
