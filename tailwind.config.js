/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: '#0f1117',
          card: '#161b27',
          elevated: '#1c2235',
          border: '#252d3d',
          hover: '#1e2636',
        },
        accent: {
          DEFAULT: '#4f7fff',
          light: '#7aa3ff',
          muted: '#2a3f6e',
        },
        emerald: {
          finance: '#10b981',
        },
      },
    },
  },
  plugins: [],
}
