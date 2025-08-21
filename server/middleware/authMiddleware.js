import { validationResult } from 'express-validator';
import createError from 'http-errors';
import jwt from 'jsonwebtoken';
import EventModel from '../models/event.js';
import authService from '../services/authService.js';

const authMiddleware = {
  /**
   * Get device information from request
   * @param {Object} req - Express request object
   * @returns {Object} Device information
   */
  getDeviceInfo: (req) => ({
    userAgent: req.headers['user-agent'],
    deviceType: req.device?.type || 'desktop',
    os: req.device?.os || 'unknown',
    browser: req.device?.browser || 'unknown',
    isMobile: req.device?.isMobile || false,
    isTablet: req.device?.isTablet || false,
    isDesktop: req.device?.isDesktop || false,
    ip: req.ip
  }),

  /**
   * Verify JWT token and attach user to request
   */
  authenticate: async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.split(' ')[1];
      console.log(token);
      if (!token) {
        console.log('Authentication Error: Authentication token is required');
        throw createError(401, 'Authentication token is required');
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        console.log('Authentication Error: Token has expired');
        return next(createError(401, 'Token has expired'));
      }
      if (error.name === 'JsonWebTokenError') {
        console.log('Authentication Error: Invalid authentication token');
        return next(createError(401, 'Invalid authentication token'));
      }
      console.log('Authentication Error:', error.message || error);
      next(createError(500, 'Authentication failed'));
    }
  },

  /**
   * Role-based authorization (supports multiple roles)
   */
  authorizeRoles: (...allowedRoles) => {
    return (req, res, next) => {
      if (!req.user?.role) {
        console.log('Authorization Error: User role not found');
        return next(createError(403, 'User role not found'));
      }

      if (!allowedRoles.includes(req.user.role)) {
        console.log('Authorization Error: Insufficient permissions for this action');
        return next(createError(403, 'Insufficient permissions for this action'));
      }
      next();
    };
  },

  /**
   * Verify user is event organizer or admin
   */
  isEventOrganizer: async (req, res, next) => {
    try {
      const eventId = req.params.id;
      if (!eventId) {
        console.log('Event Organizer Error: Event ID is required');
        throw createError(400, 'Event ID is required');
      }

      const event = await EventModel.findById(eventId);
      if (!event) {
        console.log('Event Organizer Error: Event not found');
        throw createError(404, 'Event not found');
      }

      if (event.organizer_id !== req.user.userId && req.user.role !== 'admin') {
        console.log('Event Organizer Error: Not authorized to modify this event');
        throw createError(403, 'Not authorized to modify this event');
      }

      req.event = event;
      next();
    } catch (error) {
      console.log('Event Organizer Error:', error.message || error);
      next(error);
    }
  },

  /**
   * Optional authentication (attaches user if token is valid)
   */
  optionalAuth: async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.split(' ')[1];

      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET); Auth
          const isBlacklisted = await authService.isTokenBlacklisted(token);

          if (!isBlacklisted) {
            req.user = decoded;
          }
        } catch (error) {
          // Silently ignore token verification errors
          // Optionally, you could log here if you want to trace optional auth failures
          // console.log('OptionalAuth Error:', error.message || error);
        }
      }
      next();
    } catch (error) {
      console.log('OptionalAuth Error:', error.message || error);
      next(error);
    }
  },

  /**
   * CSRF protection middleware (for non-GET requests)
   */
  csrfProtection: (req, res, next) => {
    if (req.method === 'GET') {
      return next();
    }

    const csrfToken = req.headers['x-csrf-token'] || req.body._csrf;
    if (!csrfToken || !authService.validateCsrfToken(csrfToken, req.user?.id)) {
      console.log('CSRF Protection Error: Invalid CSRF token');
      return next(createError(403, 'Invalid CSRF token'));
    }

    next();
  },

  /**
   * Validates request body using express-validator results
   */
  validateRequest: (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation Error:', errors.array());
      return next(createError(400, {
        message: 'Validation failed',
        errors: errors.array()
      }));
    }
    next();
  }
};

export default authMiddleware;