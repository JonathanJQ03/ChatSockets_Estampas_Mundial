/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/views/**/*.html",    // Crucial: Aquí están tus etiquetas <html>
    "./src/public/js/**/*.js",  // Por si acaso usas clases en JS
    "./src/*.js"                // Archivos en la raíz de src
  ],
  theme: {
    extend: {},
  },
  plugins: [
    require("daisyui"),         // Asegúrate de que esto esté aquí
  ],
}