const { palette } = require('./src/shared/theme/palette');

// Each palette token becomes a Tailwind color backed by a CSS variable,
// e.g. `bg-primary` -> rgb(var(--color-primary)). ThemeProvider swaps the
// variables between light and dark at runtime.
const colors = Object.fromEntries(
  Object.keys(palette.light).map((token) => [token, `rgb(var(--color-${token}) / <alpha-value>)`]),
);

const toVariables = (scheme) =>
  Object.fromEntries(
    Object.entries(palette[scheme]).map(([token, value]) => [`--color-${token}`, value]),
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      borderRadius: { card: '20px' },
      // Loaded in src/app/_layout.tsx (see src/shared/theme/fonts.ts).
      fontFamily: { sans: ['Figtree'] },
      // Type scale of the design: [size, line height].
      fontSize: {
        display: ['40px', { lineHeight: '48px' }],
        title: ['32px', { lineHeight: '38px', letterSpacing: '-0.6px' }],
        heading: ['22px', { lineHeight: '28px' }],
        body: ['17px', { lineHeight: '24px' }],
        label: ['15px', { lineHeight: '20px' }],
        caption: ['13px', { lineHeight: '18px' }],
      },
    },
  },
  plugins: [
    // Light values as defaults, so classes work even outside ThemeProvider.
    ({ addBase }) => addBase({ ':root': toVariables('light') }),
  ],
};
