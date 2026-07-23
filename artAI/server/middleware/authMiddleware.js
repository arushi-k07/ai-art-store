const jwt = require("jsonwebtoken");

// Checks that a valid JWT token was sent in the request header.
// Use this on any route only logged-in users should reach.
exports.requireLogin = (req, res, next) => {
  const authHeader = req.headers.authorization; // expected format: "Bearer <token>"
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // now req.user.userId and req.user.role are available downstream
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Use this AFTER requireLogin on routes only the admin (you) should reach.
exports.requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};
