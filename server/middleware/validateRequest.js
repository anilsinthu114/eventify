import { validationResult } from 'express-validator';
import logger from '../utils/logger.js';

/**
 * Middleware to validate request using express-validator results
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 * @returns {void}
 */
export const validateRequest = (req, res, next) => {
    // Get validation errors from the request
    const errors = validationResult(req);
    
    // If there are validation errors, handle them
    if (!errors.isEmpty()) {
        // Log validation errors in development
        if (process.env.NODE_ENV === 'development') {
            logger.warn('Validation errors:', {
                path: req.path,
                method: req.method,
                errors: errors.array()
            });
        }

        // Format error response
        const formattedErrors = errors.array().map(error => ({
            param: error.path,
            msg: error.msg,
            location: error.location,
            ...(error.value && { value: error.value })
        }));

        return res.status(400).json({ 
            success: false,
            error: 'Validation failed',
            errors: formattedErrors,
            ...(process.env.NODE_ENV === 'development' && {
                stack: new Error().stack
            })
        });
    }

    // If no errors, proceed to next middleware
    next();
};

/**
 * Async version of validateRequest that works with async/await
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 * @returns {Promise<void>}
 */
export const asyncValidateRequest = async (req, res, next) => {
    try {
        await Promise.all(
            req._validationContexts.map(context => context.run(req))
        );
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            throw new Error('Validation failed');
        }
        next();
    } catch (error) {
        if (error.message === 'Validation failed') {
            const formattedErrors = validationResult(req).array().map(err => ({
                param: err.path,
                msg: err.msg,
                location: err.location
            }));
            
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                errors: formattedErrors
            });
        }
        
        logger.error('Validation middleware error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error during validation'
        });
    }
};