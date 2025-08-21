export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
      try {
        // Ensure authentication has been done
        if (!req.user) {
          return res.status(401).json({ success: false, message: 'Unauthorized' });
        }
  
        // Check if user's role is in allowed roles
        if (!allowedRoles.includes(req.user.role)) {
          return res.status(403).json({
            success: false,
            message: `Access denied: Requires one of [${allowedRoles.join(', ')}]`,
          });
        }
  
        // Proceed if role is valid
        next();
      } catch (err) {
        res.status(500).json({ success: false, message: 'Internal Server Error' });
      }
    };
  };
  