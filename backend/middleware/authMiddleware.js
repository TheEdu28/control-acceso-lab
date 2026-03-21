const jwt = require("jsonwebtoken");
const BlacklistedToken = require("../models/BlacklistedToken");

function extractBearerToken(authorizationHeader) {
  if (!authorizationHeader || typeof authorizationHeader !== "string") {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (!scheme || !token || scheme.toLowerCase() !== "bearer") {
    return null;
  }

  return token.trim();
}

module.exports = async (req, res, next) => {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    return res.status(401).json({ error: "Formato Bearer invalido" });
  }

  const isRevoked = await BlacklistedToken.exists({ token });
  if (isRevoked) {
    return res.status(401).json({ error: "Token revocado" });
  }

  

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
};