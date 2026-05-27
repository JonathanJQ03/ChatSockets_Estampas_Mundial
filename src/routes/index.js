const express = require("express");
const router = express.Router();
const path = require("path");
const isLoggedIn = require("../middleware/isLoggedIn");
const views = path.join(__dirname, "/../views");

// Modificado: Se utiliza path.join para resolver la ruta del archivo de forma segura y compatible entre diferentes sistemas operativos (Linux/Windows)
router.get("/", isLoggedIn, (req, res) => {
  res.sendFile(path.join(views, "index.html")); 
});

router.get("/register", (req, res) => {
  res.sendFile(path.join(views, "register.html")); 
});

// Aumentado: Manejo arquitectónico de errores para capturar solicitudes a páginas que no existen (404 Not Found)
router.use((req, res) => {
  res.status(404).send("Recurso no encontrado en el servidor distribuido");
});

module.exports = router;