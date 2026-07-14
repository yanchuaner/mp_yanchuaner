/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // 品牌色 — 与 Web 端保持一致
        brand: {
          DEFAULT: '#3656B0',
          5: 'rgba(54,86,176,0.05)',
          10: 'rgba(54,86,176,0.1)',
          20: 'rgba(54,86,176,0.2)',
          30: 'rgba(54,86,176,0.3)',
          fg: '#1D2A57',
        },
        // 强调色 (CTA)
        accent: {
          DEFAULT: '#0F9F92',
        },
        // 表面色
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F5F7FC',
        },
        // 描边
        border: {
          line: 'rgba(54,86,176,0.12)',
        },
      },
      borderRadius: {
        btn: '12px',
        card: '16px',
        modal: '20px',
      },
      boxShadow: {
        'card-sm': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-md': '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        'card-lg': '0 10px 30px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.05)',
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false, // 小程序不需要 CSS reset
  },
}
