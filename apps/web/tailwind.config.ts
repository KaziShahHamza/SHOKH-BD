/**
 * Tailwind CSS configuration synced 1:1 with design/tokens.json (Minimal Luxe palette).
 * Defines brand colors, typography scale, spacing, radii, shadows, and motion curves.
 */
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#F8F9FA',
          card: '#FFFFFF',
          surface: '#EEF0F3',
          subtle: '#E4E7EC',
          inverse: '#1F1F1F',
        },
        text: {
          primary: '#1F1F1F',
          secondary: '#6E7C7C',
          muted: '#8C969E',
          inverse: '#F8F9FA',
        },
        border: {
          subtle: '#DCE0E6',
          strong: '#CBD2D9',
          focus: '#C8A96B',
        },
        accent: {
          primary: '#1F1F1F',
          primaryHover: '#333333',
          gold: '#C8A96B',
          goldHover: '#B59454',
        },
        semantic: {
          success: '#15803D',
          successBg: '#F0FDF4',
          warning: '#B45309',
          warningBg: '#FFFBEB',
          danger: '#B91C1C',
          dangerBg: '#FEF2F2',
          info: '#1D4ED8',
          infoBg: '#EFF6FF',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      maxWidth: {
        container: '1280px',
      },
      borderRadius: {
        xs: '6px',
        sm: '8px',
        md: '10px',
      },
      boxShadow: {
        drawer: '0 12px 32px rgba(0, 0, 0, 0.08)',
        dropdown: '0 4px 16px rgba(0, 0, 0, 0.06)',
      },
      transitionTimingFunction: {
        luxe: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        fast: '150ms',
        base: '220ms',
        slow: '320ms',
      },
    },
  },
  plugins: [],
};

export default config;
