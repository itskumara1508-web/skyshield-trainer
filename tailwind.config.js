/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ops: {
          bg: '#0B0C0E',
          rail: '#101114',
          surface: '#141519',
          surfaceHover: '#1B1D22',
          card: '#16181C',
          border: 'rgba(255, 255, 255, 0.08)',
          borderStrong: 'rgba(255, 255, 255, 0.14)',
          lime: '#C6F135',
          limeHover: '#D4FF45',
          limeDim: '#9AC31D',
          amber: '#F5A623',
          coral: '#E5484D',
          emerald: '#2ED47A',
          steel: '#8C919B',
          muted: '#5D626D',
          text: '#F4F5F7',
        },
        // Keep legacy defense.* aliases harmonized with the refined obsidian aesthetic
        defense: {
          bg: '#0B0C0E',
          dark: '#08090B',
          surface: '#141519',
          surfaceHover: '#1B1D22',
          border: 'rgba(255, 255, 255, 0.09)',
          borderLight: '#2B2E35',
          red: '#C6F135',
          redGlow: '#C6F135',
          redLaser: '#E5484D',
          redDark: '#6F8B15',
          cyan: '#C6F135',
          cyanDim: '#9AC31D',
          amber: '#F5A623',
          amberDim: '#B4740E',
          text: '#F4F5F7',
          muted: '#8C919B',
          whiteDim: '#D8DCE3'
        },
        threat: {
          hostile: '#E5484D',
          unknown: '#F5A623',
          friendly: '#2ED47A',
          benign: '#56B4E9',
        },
        tricolor: {
          saffron: '#FF9933',
          white: '#FFFFFF',
          green: '#138808',
        }
      },
      fontFamily: {
        heading: ['Space Grotesk', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        subheading: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        sans: ['Inter', 'Plus Jakarta Sans', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'ops-glass': '0 24px 60px -16px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        'ops-card': '0 12px 32px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        'lime-glow': '0 0 24px rgba(198, 241, 53, 0.35)',
        'lime-glow-sm': '0 0 12px rgba(198, 241, 53, 0.28)',
        'red-glow': '0 0 22px rgba(229, 72, 77, 0.4)',
        'red-glow-sm': '0 0 12px rgba(229, 72, 77, 0.3)',
        'cyan-glow': '0 0 22px rgba(198, 241, 53, 0.35)',
        'cyan-glow-sm': '0 0 12px rgba(198, 241, 53, 0.28)',
        'amber-glow': '0 0 20px -3px rgba(245, 166, 35, 0.35)',
        'green-glow': '0 0 20px -3px rgba(46, 212, 122, 0.35)',
      },
      animation: {
        'radar-sweep': 'radarSweep 4s linear infinite',
        'pulse-slow': 'pulse 2.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'dash-flow': 'dashFlow 2.6s linear infinite',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        dashFlow: {
          '0%': { strokeDashoffset: '40' },
          '100%': { strokeDashoffset: '0' },
        },
      }
    },
  },
  plugins: [],
}
