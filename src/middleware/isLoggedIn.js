module.exports = (req, res, next) => {
  // Modificado: Se extrae y se limpia el valor de la cookie para evitar transacciones con datos vacíos o corruptos
  const username = req.cookies && req.cookies.username ? req.cookies.username.trim() : null;

  // Modificado: Validación estricta que exige que el alias exista, no esté vacío y cumpla con la longitud mínima de la arquitectura
  if (username && username.length >= 3) {
    next();
  } else {
    // Aumentado: Limpieza preventiva de la cookie corrupta o inválida antes de redirigir al registro
    res.clearCookie("username", { path: "/" });
    res.redirect("/register");
  }
};