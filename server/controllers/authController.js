import authMiddleware from '../middleware/authMiddleware.js';
import authService from '../services/authService.js';

const authController = {
  async login(req, res, next) {
    try {
      console.debug('[authController] Login request body:', req.body);
      const { username, password } = req.body;
      const deviceInfo = authMiddleware.getDeviceInfo(req);
      console.debug('[authController] Device info:', deviceInfo);

      const { accessToken, refreshToken, user } = await authService.login(
        username,
        password,
        deviceInfo,
        req.ip
      );

      console.debug('[authController] Login successful:', { user, accessToken, refreshToken });

      // Set HTTP-only cookie for refresh token (optional)
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.json({
        accessToken,
        user
      });
    } catch (error) {
      console.debug('[authController] Login error:', error);
      next(error);
    }
  },

  async register(req, res, next) {
    try {
      const { username, email, password, role } = req.body;
      console.debug('[authController] Register request body:', req.body);

      const deviceInfo = authMiddleware.getDeviceInfo(req);
      console.debug('[authController] Device info:', deviceInfo);

      const validRoles = ['user', 'organizer'];
      let assignedRole = role;
      if (!assignedRole || !validRoles.includes(assignedRole)) {
        assignedRole = 'user';
      }
      console.debug('[authController] Assigned role:', assignedRole);

      const { accessToken, refreshToken, user } = await authService.register(
        username,
        email,
        password,
        assignedRole,
        deviceInfo,
        req.ip
      );

      console.debug('[authController] Registration successful:', { user, accessToken, refreshToken });

      // Set HTTP-only cookie for refresh token (optional)
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.status(201).json({
        accessToken,
        user
      });
    } catch (error) {
      console.debug('[authController] Registration error:', error);

      // Send error info to frontend for duplicate user or invalid input
      if (error.message && error.message.includes('User already exists')) {
        console.debug('[authController] Registration conflict: user already exists');
        return res.status(409).json({ 
          error: 'User already exists',
          info: 'A user with this username or email already exists. Please use a different one.'
        });
      }
      if (error.message && error.message.includes('Invalid credentials')) {
        console.debug('[authController] Registration invalid credentials');
        return res.status(400).json({ 
          error: 'Invalid registration details',
          info: 'Please check your registration information and try again.'
        });
      }
      // Send generic error info to frontend
      return res.status(500).json({
        error: 'Registration failed',
        info: error.message || 'An unexpected error occurred during registration.'
      });
      // Optionally, you can still call next(error) if you want error middleware to handle it as well
      // next(error);
    }
  },

  async loginWithGoogle(req, res, next) {
    try {
      console.debug('[authController] Google login request body:', req.body);
      const { credential } = req.body;
      const deviceInfo = authMiddleware.getDeviceInfo(req);
      console.debug('[authController] Device info:', deviceInfo);

      const { accessToken, refreshToken, user } = await authService.loginWithGoogle(
        credential,
        deviceInfo,
        req.ip
      );

      console.debug('[authController] Google login successful:', { user, accessToken, refreshToken });

      // Set HTTP-only cookie for refresh token (optional)
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      res.json({
        accessToken,
        user
      });
    } catch (error) {
      console.debug('[authController] Google login error:', error);
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      // Get refresh token ID from either cookie or body
      const refreshTokenId = req.cookies?.refreshTokenId || req.body.refreshTokenId;
      console.debug('[authController] Logout request. refreshTokenId:', refreshTokenId);

      await authService.logout(refreshTokenId);

      // Clear cookies if using them
      res.clearCookie('refreshToken');
      res.clearCookie('refreshTokenId');

      console.debug('[authController] Logout successful, cookies cleared');
      res.json({ message: 'Logged out successfully' });
    } catch (error) {
      console.debug('[authController] Logout error:', error);
      next(error);
    }
  },

  async logoutAll(req, res, next) {
    try {
      // Requires authentication middleware to set req.user
      console.debug('[authController] Logout all devices for user:', req.user?.id);
      await authService.logoutAllDevices(req.user.id);

      // Clear cookies if using them
      res.clearCookie('refreshToken');
      res.clearCookie('refreshTokenId');

      console.debug('[authController] Logout all devices successful, cookies cleared');
      res.json({ message: 'Logged out from all devices successfully' });
    } catch (error) {
      console.debug('[authController] Logout all error:', error);
      next(error);
    }
  },

  async verifyToken(req, res, next) {
    try {
      // Typically this would be from Authorization header
      const token = req.headers.authorization?.split(' ')[1] || req.body.token;
      console.debug('[authController] Verify token request. Token:', token ? '[REDACTED]' : 'None');
      const result = await authService.verifyToken(token);

      if (!result.valid) {
        console.debug('[authController] Token invalid:', result);
        return res.status(401).json(result);
      }

      console.debug('[authController] Token valid:', result);
      res.json(result);
    } catch (error) {
      console.debug('[authController] Verify token error:', error);
      next(error);
    }
  },

  async refreshToken(req, res, next) {
    try {
      // Get refresh token from either cookie or body
      const oldRefreshToken = req.cookies?.refreshToken || req.body.refreshToken;
      const deviceInfo = authMiddleware.getDeviceInfo(req);
      console.debug('[authController] Refresh token request. Old refreshToken:', oldRefreshToken ? '[REDACTED]' : 'None');
      console.debug('[authController] Device info:', deviceInfo);

      const { accessToken, refreshToken, user } = await authService.refreshToken(
        oldRefreshToken,
        deviceInfo,
        req.ip
      );

      console.debug('[authController] Refresh token successful:', { user, accessToken, refreshToken });

      // Update HTTP-only cookie if using cookie storage
      if (req.cookies?.refreshToken) {
        res.cookie('refreshToken', refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });
        console.debug('[authController] Refresh token cookie updated');
      }

      res.json({
        accessToken,
        user,
        refreshToken: req.cookies?.refreshToken ? undefined : refreshToken
      });
    } catch (error) {
      console.debug('[authController] Refresh token error:', error);
      next(error);
    }
  },

  async getSessions(req, res, next) {
    try {
      // Requires authentication middleware to set req.user
      console.debug('[authController] Get sessions for user:', req.user?.id);
      const sessions = await authService.getUserSessions(req.user.id);
      console.debug('[authController] Sessions fetched:', sessions);
      res.json(sessions);
    } catch (error) {
      console.debug('[authController] Get sessions error:', error);
      next(error);
    }
  }
};

export default authController;