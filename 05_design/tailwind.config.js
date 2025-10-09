/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'background': '#FFFFFF',
        'foreground': '#000000',
        'card': '#FFFFFF',
        'card-foreground': '#0A0A0A',
        'primary': '#030213',
        'primary-foreground': '#FFFFFF',
        'muted': '#717182',
        'muted-foreground': '#999999',
        'danger': '#D4183D',
        'danger-foreground': '#FFFFFF',
        'border': 'rgba(0, 0, 0, 0.1)',
      },
      boxShadow: {
        'dialog': '0px 10px 15px 0px rgba(0, 0, 0, 0.1), 0px 4px 6px 0px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'lg': '12.75px',
        'md': '8.75px',
        'sm': '6.75px',
      },
      maxWidth: {
        '7xl': '1120px',
      },
      fontSize: {
        'heading': ['16px', '0.984375em'],
        'title': ['16px', '1.53125em'],
        'body': ['12px', '1.4583333333em'],
        'small': ['11.3px', '1.548672540231341em'],
      },
      fontFamily: {
        'inter': ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
}
