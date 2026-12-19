/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        oatmeal: '#FAF8F5',
        sage: {
          DEFAULT: '#5B7A68',
          light: '#EBF0EC',
          mid: '#7A9987',
          dark: '#466151',
        },
        warmwood: {
          DEFAULT: '#C88A55',
          light: '#F7EFE7',
          dark: '#A56D3D',
        },
        amberwarn: {
          DEFAULT: '#F59E0B',
          light: '#FEF6E4',
          border: '#F6D48B',
        },
        ink: {
          DEFAULT: '#2E322E',
          secondary: '#626962',
          muted: '#939993',
        }
      },
      fontFamily: {
        sans: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Noto Sans SC"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Helvetica Neue"',
          'sans-serif'
        ],
        serif: [
          '"Songti SC"',
          '"Noto Serif SC"',
          'Georgia',
          'serif'
        ]
      },
      boxShadow: {
        'phone': '0 24px 64px -16px rgba(46, 50, 46, 0.16), 0 4px 16px -4px rgba(46, 50, 46, 0.06)',
        'soft': '0 4px 20px -4px rgba(91, 122, 104, 0.08)',
        'card': '0 2px 12px -2px rgba(46, 50, 46, 0.04)',
      }
    },
  },
  plugins: [],
};
