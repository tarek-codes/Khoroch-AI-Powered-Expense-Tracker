import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Khoroch brand: emerald green accent on warm paper-white / deep charcoal surfaces.
export const khorochTheme = defineTheme({
  name: 'khoroch',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#15803D', '#34D399'],
    '--color-on-accent': ['#FFFFFF', '#052E1B'],
    '--color-accent-muted': ['#15803D1F', '#34D3992E'],
    '--color-text-accent': ['#15803D', '#4ADE80'],
    '--color-background-body': ['#E9E4D8', '#0E1110'],
    '--color-background-surface': ['#F3EFE5', '#171B19'],
    '--color-background-card': ['#F3EFE5', '#171B19'],
    '--color-background-popover': ['#F7F4EC', '#1E2321'],
    '--color-background-muted': ['#1C1A1409', '#FFFFFF0D'],
    '--color-border': ['#46391F1F', '#FFFFFF1A'],
    '--color-border-emphasized': ['#C9C1AC', '#3A413E'],
    // Secondary text carries a hint of the brand green instead of flat grey.
    '--color-text-secondary': ['#4A5844', '#A9BFB1'],
    '--font-family-body': 'var(--font-current, system-ui), sans-serif',
    '--font-family-heading': 'var(--font-current, system-ui), sans-serif',
    '--color-data-categorical-green': ['#16A34A', '#34D399'],
    '--color-data-categorical-orange': ['#D99A0B', '#F5B83D'],
  },
});
