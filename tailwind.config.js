/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      // Cinzas de texto mais escuros que o padrão do Tailwind, para passar no contraste
      // mínimo (WCAG AA, 4,5:1) também sobre o fundo creme da marca.
      colors: { slate: { 400: '#5f6b7d', 500: '#525f71' } },
    },
  },
  plugins: [],
};
