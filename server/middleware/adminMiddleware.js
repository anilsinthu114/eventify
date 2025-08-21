// middleware/adminMiddleware.js

export const isAdmin = (req, res, next) => {
    try {
      // Ensure user is authenticated (req.user is set by authMiddleware)
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
  
      // Check if role is admin
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied: Admins only' });
      }
  
      // Proceed to next handler
      next();
    } catch (err) {
      res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
  };
  