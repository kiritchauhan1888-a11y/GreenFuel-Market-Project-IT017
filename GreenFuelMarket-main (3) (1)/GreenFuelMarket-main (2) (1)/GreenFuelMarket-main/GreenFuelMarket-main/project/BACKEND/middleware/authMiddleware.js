import jwt from 'jsonwebtoken';

export default (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ message: 'No token, authorization denied' });

  // Support both "Bearer <token>" and raw token
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
  const JWT_SECRET = process.env.JWT_SECRET || "sdbduen474hrn930r3t8tikgor9jgfkdjgsgj";

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Attach user id and role to request for downstream handlers
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.user = { id: decoded.userId, role: decoded.role };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
