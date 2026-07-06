/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        chad: {
          bg: '#0A0A0F',
          card: '#13131A',
          border: '#1E1E2A',
          purple: '#8B5CF6',
          'purple-dark': '#6D28D9',
          green: '#10B981',
          red: '#EF4444',
          gold: '#F59E0B',
          text: '#FFFFFF',
          'text-secondary': '#9CA3AF',
          'text-muted': '#6B7280',
        },
      },
      fontFamily: {
        sans: ['Inter'],
        mono: ['JetBrainsMono'],
      },
    },
  },
  plugins: [],
};
