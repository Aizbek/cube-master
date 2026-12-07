import twColors from 'tailwindcss/colors';
import families from './src/theme/families.json' with { type: 'json' };

// Every Tailwind palette colour the app uses resolves to a token from src/theme/palette.css,
// so the whole look (both modes) is set by the palette, not by class names.
const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const colors = {
  transparent: 'transparent',
  current: 'currentColor',
  inherit: 'inherit',
  white: 'oklch(var(--c-white) / <alpha-value>)',
  black: 'oklch(var(--c-black) / <alpha-value>)',
};
for (const [family, role] of Object.entries(families)) {
  if (!twColors[family]) continue;
  colors[family] = Object.fromEntries(shades.map((s) => [s, `oklch(var(--c-${role}-${s}) / <alpha-value>)`]));
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    colors,
    extend: {
      colors: {
        cube: { white: '#FFFFFF', yellow: '#FFD600', green: '#00A86B', blue: '#0051A2', orange: '#FF5800', red: '#C41E3A' },
      },
    },
  },
  plugins: [],
};
