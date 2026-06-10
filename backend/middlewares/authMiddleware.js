const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Get token from headers
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ message: "No token provided" }); // 401 is better than 400
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" }); // 403 is clearer
    }

    req.user = decoded; // attach decoded user info
    next();
  });
};

module.exports = authMiddleware;
