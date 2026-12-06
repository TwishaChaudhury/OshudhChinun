/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F3EA',
        'cream-soft': '#FBF9F4',
        olive: '#2A3321',
        'olive-muted': '#555E4B',
        sand: '#C8B588',
        'sand-light': '#EFE7D4',
        'border-sand': '#E5DEC9',
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif Bengali"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
