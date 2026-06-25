const jwt = require('jsonwebtoken');

// Permite acceso público (modo galería) pero adjunta el usuario si hay token válido
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    // token inválido: se ignora, se trata como anónimo
  }
  next();
}

module.exports = optionalAuth;
