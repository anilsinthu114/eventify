import express from 'express';
import { body } from 'express-validator';
import { getPool } from '../config/db.js';
import UserController from '../controllers/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/fileUpload.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import User from '../models/users.js';
import UserService from '../services/userService.js';

const router = express.Router();

// Initialize services
function createUserController() {
  try {
    const pool = getPool();
    const userModel = new User(pool);
    const userService = new UserService(userModel);
    return new UserController(userService);
  } catch (error) {
    console.error('Service initialization failed:', error);
    throw error;
  }
}

// Apply authentication middleware
router.use(authMiddleware.authenticate);

// Create controller instance
const userController = createUserController();

// Profile routes
router.route('/me')
  .get(userController.getProfile.bind(userController))
  .put(
    uploadSingle,
    [
      body('username').optional().trim().isLength({ min: 3 })
        .withMessage('Username must be at least 3 characters'),
      body('email').optional().isEmail()
        .withMessage('Valid email is required'),
      body('phone').optional().isMobilePhone()
        .withMessage('Valid phone number required'),
      body('address').optional().trim().isLength({ max: 255 })
        .withMessage('Address too long')
    ],
    userController.updateProfile.bind(userController)
  );

// Password change route
router.post('/me/change-password',
  [
    body('currentPassword').notEmpty()
      .withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
  ],
  userController.changePassword.bind(userController)
);

// Bookings route
router.get('/me/bookings',
  authorizeRoles('user', 'organizer', 'admin'),
  userController.getUserBookings.bind(userController)
);

export default router;