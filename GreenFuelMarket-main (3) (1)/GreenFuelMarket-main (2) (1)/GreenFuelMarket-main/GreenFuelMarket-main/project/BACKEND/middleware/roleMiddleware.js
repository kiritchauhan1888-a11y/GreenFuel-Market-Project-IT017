export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    const role = req.userRole || (req.user && req.user.role);

    if (!role) {
      return res.status(403).json({ message: 'Role not found for user' });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }

    next();
  };
};

