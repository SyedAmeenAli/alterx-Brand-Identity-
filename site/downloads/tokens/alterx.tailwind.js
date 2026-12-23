/* AlterX brand tokens for Tailwind CSS · v2.0 · December 2026
   Use: const alterx = require('./alterx.tailwind.js'); module.exports = { presets: [alterx], ... } */
module.exports = {
  theme: {
    extend: {
      colors: {
        'ink': '#090B0A',
        'paper': '#F5F6F3',
        'mint': '#35EFC0',
        'graphite': '#171D19',
        'elevated': '#2A302C',
        'mint-ink': '#006747',
        'mid': '#A5ADA8',
        'mist': '#E6E9E7',
        'white': '#FFFFFF',
        'black': '#000000',
        app: {
          'background': '#191919',
          'panel': '#1F1F1F',
          'panel-2': '#252525',
          'panel-3': '#2B2B2B',
          'line': '#303030',
          'line-strong': '#4A4A4A',
          'shadow': '#0C0C0C',
          'ink': '#F4F4F2',
          'text': '#C9C9C6',
          'muted': '#8A8A86',
          'accent': '#35EFC0',
          'on-accent': '#141414'
        }
      },
      fontFamily: {
        display: ['Chillax', 'system-ui', 'sans-serif'],
        text: ['Chillax', 'system-ui', 'sans-serif'],
        number: ['Switzer', 'system-ui', 'sans-serif'],
        mono: ['"Azeret Mono"', 'ui-monospace', 'monospace']
      },
      letterSpacing: { display: '-0.055em', heading: '-0.045em', label: '0.08em' },
      transitionTimingFunction: { ax: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      transitionDuration: { fast: '200ms', base: '350ms', slow: '900ms', field: '1400ms' }
    }
  }
};
