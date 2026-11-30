/**
 * DOLAN Design System Tokens
 * Palet warna, spacing, radius, tipografi, dan efek visual terpusat.
 */

export const tokens = {
  colors: {
    // Biru utama & gradien
    primary: '#2563EB',
    bright: '#3B82F6',
    sky: '#60A5FA',
    deep: '#1D4ED8',

    // Biru gelap (Mode ASALink Arena)
    arenaDark: '#0B1B4D',
    arenaNight: '#0F172A',
    arenaSurface: '#162454',

    // Aksen
    cyan: '#22D3EE',
    gold: '#FBBF24',
    orange: '#F97316',

    // Warna opsi jawaban A, B, C, D
    options: {
      A: {
        bg: '#818CF8',
        hover: '#6366F1',
        text: '#0F1A3D',
        border: '#A5B4FC',
      },
      B: {
        bg: '#FDBA74',
        hover: '#FB923C',
        text: '#0F1A3D',
        border: '#FED7AA',
      },
      C: {
        bg: '#5EEAD4',
        hover: '#2DD4BF',
        text: '#0F1A3D',
        border: '#99F6E4',
      },
      D: {
        bg: '#F9A8D4',
        hover: '#F472B6',
        text: '#0F1A3D',
        border: '#FBCFE8',
      },
    },

    // Status jawaban
    correct: '#34D399',
    wrong: '#FB7185',

    // Netral terang & teks
    lightBg: '#F4F7FF',
    surface: '#FFFFFF',
    darkText: '#0F1A3D',
    mutedText: '#475569',
  },

  gradients: {
    splash: 'linear-gradient(160deg, #1D4ED8 0%, #3B82F6 52%, #60A5FA 100%)',
    heroCard: 'linear-gradient(135deg, #1D4ED8 0%, #2563EB 55%, #3B82F6 100%)',
    arenaBg: 'linear-gradient(180deg, #0B1B4D 0%, #0F172A 100%)',
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '32px',
    screenPadding: '20px',
    touchTargetMin: '44px',
  },

  radius: {
    md: '12px',
    lg: '16px',
    xl: '20px',
    '2xl': '24px',
    pill: '9999px',
  },

  typography: {
    displayFont: '"Plus Jakarta Sans", sans-serif',
    bodyFont: '"Inter", sans-serif',
    monoFont: '"JetBrains Mono", monospace',
  },

  shadows: {
    blueSoft: '0 10px 28px -6px rgba(37, 99, 235, 0.16)',
    blueHero: '0 16px 36px -8px rgba(29, 78, 216, 0.35)',
    arenaNeon: '0 0 24px rgba(34, 211, 238, 0.16), 0 12px 28px -8px rgba(0, 0, 0, 0.55)',
  },
} as const;

export type OptionKey = 'A' | 'B' | 'C' | 'D';
