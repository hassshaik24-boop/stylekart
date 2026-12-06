const jwt = require("jsonwebtoken");

function httpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function authMiddleware(req, res, next) {
  const token = req.cookies.accessToken;

  if (!token) {
    return next(httpError("Not authenticated", 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    return next(httpError("Invalid or expired token", 401));
  }
}

module.exports = authMiddleware;