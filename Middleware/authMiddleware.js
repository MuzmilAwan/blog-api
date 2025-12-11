const jwt = require('jsonwebtoken');
require('dotenv').config()

// Middleware for JWT validation
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]; // 'Bearer <token>'
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Unauthorized to verify" });
  }

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: "Unauthorized and error" });
    }
    req.user = decoded;
    next();
  });
};

module.exports = {verifyToken}