import express from 'express';
import authController from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/google', authController.loginWithGoogle);
router.post('/verify-token', authController.verifyToken);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authMiddleware.authenticate, authController.logout);

export default router;

// import express from 'express';
// import { body } from 'express-validator';
// import authMiddleware from '../middleware/authMiddleware.js';
// // import { asyncValidateRequest, validateRequest } from '../middleware/validateRequest.js';
// import authService from '../services/authService.js';

// const router = express.Router();

// // POST /api/auth/login
// router.post(
//   '/login',
//   [
//     body('username').trim().notEmpty().withMessage('Username is required'),
//     body('password').notEmpty().withMessage('Password is required')
//   ],
//   validateRequest,
//   async (req, res) => {
//     try {
//       const { username, password } = req.body;
//       const deviceInfo = req.headers['user-agent'];
//       const ipAddress = req.ip;
      
//       const result = await authService.login(username, password, deviceInfo, ipAddress);
//       res.json(result);
//     } catch (error) {
//       res.status(401).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/register
// router.post(
//   '/register',
//   [
//     body('username')
//       .trim()
//       .notEmpty().withMessage('Username is required')
//       .isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
//     body('email')
//       .isEmail().withMessage('Valid email is required'),
//     body('password')
//       .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
//   ],
//   asyncValidateRequest,
//   async (req, res) => {
//     try {
//       const { username, email, password, role = 'user' } = req.body;
//       const deviceInfo = req.headers['user-agent'];
//       const ipAddress = req.ip;
      
//       const result = await authService.register(username, email, password, role, deviceInfo, ipAddress);
//       res.status(201).json(result);
//     } catch (error) {
//       res.status(400).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/google
// router.post(
//   '/google',
//   [
//     body('credential').notEmpty().withMessage('Google credential is required')
//   ],
//   validateRequest,
//   async (req, res) => {
//     try {
//       const { credential } = req.body;
//       const deviceInfo = req.headers['user-agent'];
//       const ipAddress = req.ip;
      
//       const result = await authService.loginWithGoogle(credential, deviceInfo, ipAddress);
//       res.json(result);
//     } catch (error) {
//       res.status(401).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/logout
// router.post(
//   '/logout',
//   authMiddleware.authenticate,
//   [
//     body('refreshTokenId').notEmpty().withMessage('Refresh token ID is required')
//   ],
//   validateRequest,
//   async (req, res) => {
//     try {
//       const { refreshTokenId } = req.body;
//       await authService.logout(refreshTokenId);
//       res.json({ success: true, message: 'Logged out successfully' });
//     } catch (error) {
//       res.status(400).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/logout-all
// router.post(
//   '/logout-all',
//   authMiddleware.authenticate,
//   async (req, res) => {
//     try {
//       await authService.logoutAllDevices(req.user.id);
//       res.json({ success: true, message: 'Logged out from all devices successfully' });
//     } catch (error) {
//       res.status(400).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/refresh-token
// router.post(
//   '/refresh-token',
//   [
//     body('refreshToken').notEmpty().withMessage('Refresh token is required')
//   ],
//   validateRequest,
//   async (req, res) => {
//     try {
//       const { refreshToken } = req.body;
//       const deviceInfo = req.headers['user-agent'];
//       const ipAddress = req.ip;
      
//       const result = await authService.refreshToken(refreshToken, deviceInfo, ipAddress);
//       res.json(result);
//     } catch (error) {
//       res.status(401).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // GET /api/auth/sessions
// router.get(
//   '/sessions',
//   authMiddleware.authenticate,
//   async (req, res) => {
//     try {
//       const sessions = await authService.getUserSessions(req.user.id);
//       res.json({ success: true, sessions });
//     } catch (error) {
//       res.status(400).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// // POST /api/auth/verify-token
// router.post(
//   '/verify-token',
//   [
//     body('token').notEmpty().withMessage('Token is required')
//   ],
//   validateRequest,
//   async (req, res) => {
//     try {
//       const { token } = req.body;
//       const result = await authService.verifyToken(token);
//       res.json(result);
//     } catch (error) {
//       res.status(401).json({ 
//         success: false,
//         error: error.message 
//       });
//     }
//   }
// );

// export default router;