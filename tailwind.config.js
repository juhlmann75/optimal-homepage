const flowbiteReact = require("flowbite-react/plugin/tailwindcss");

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./components/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
    "./public/**/*.html",
    ".flowbite-react/class-list.json"
  ],
  plugins: [
    flowbiteReact
  ],
  theme: {
    container: {
      center: true,
    },
    extend: {
		scale: {
		'175': '1.75',
		'200': '2.00',
		}
	},
  },
}
