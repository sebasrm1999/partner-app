// Single source of truth for the app colors. Plain CommonJS so both
// tailwind.config.js and TypeScript can read it.
// Values are "R G B" channels, the format NativeWind CSS variables use.

const palette = {
  light: {
    background: '253 248 246', // warm cream
    surface: '255 255 255',
    'surface-selected': '245 234 238',
    text: '51 44 58',
    'text-muted': '107 99 116',
    primary: '242 167 187', // pastel rose
    'primary-strong': '168 66 99', // rose for text and links
    secondary: '196 181 253', // lavender
    accent: '167 230 207', // mint
    warning: '253 204 160', // peach
    danger: '239 138 138',
    'on-primary': '51 44 58', // text on pastel fills
    border: '147 136 156', // outline of fields and checkboxes
  },
  dark: {
    background: '30 27 36',
    surface: '42 38 50',
    'surface-selected': '56 50 66',
    text: '245 240 246',
    'text-muted': '184 176 193',
    primary: '232 155 178',
    'primary-strong': '247 182 202',
    secondary: '167 150 232',
    accent: '128 201 175',
    warning: '232 183 140',
    danger: '230 122 122',
    'on-primary': '30 27 36',
    border: '133 122 147',
  },
};

module.exports = { palette };
