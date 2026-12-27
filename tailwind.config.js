/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        page: 'var(--bg-page)',
        card: 'var(--bg-card)',
        subtle: 'var(--bg-subtle)',
        border: 'var(--border-color)',
        primary: {
          DEFAULT: 'var(--accent-strong)',
          soft: 'var(--accent-bg)',
          pastel: 'var(--accent-pastel)',
        },
        pastel: {
          pink: 'var(--pink)',
          'pink-bg': 'var(--pink-bg)',
          'pink-text': 'var(--pink-text)',
          lavender: 'var(--lavender)',
          'lavender-bg': 'var(--lavender-bg)',
          'lavender-text': 'var(--lavender-text)',
          sage: 'var(--sage)',
          'sage-bg': 'var(--sage-bg)',
          'sage-text': 'var(--sage-text)',
          peach: 'var(--peach)',
          'peach-bg': 'var(--peach-bg)',
          'peach-text': 'var(--peach-text)',
          butter: 'var(--butter)',
          'butter-bg': 'var(--butter-bg)',
          'butter-text': 'var(--butter-text)',
        },
      },
      borderRadius: {
        sm: '10px',
        md: '16px',
        lg: '22px',
        xl: '28px',
      },
      boxShadow: {
        soft: 'var(--shadow-sm)',
        card: 'var(--shadow-md)',
        lifted: 'var(--shadow-hover)',
      },
    },
  },
  plugins: [],
};
