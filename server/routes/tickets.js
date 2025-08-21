import express from 'express';
import { authenticate, checkRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create tickets (Organizer only)
router.post('/', 
  authenticate, 
  checkRole('organizer'),
  async (req, res) => {
    try {
      const { eventId, name, price, quantity } = req.body;
      
      await req.pool.query(
        `INSERT INTO tickets 
        (event_id, name, price, quantity) 
        VALUES (?, ?, ?, ?)`,
        [eventId, name, price, quantity]
      );

      res.status(201).json({ success: true });
    } catch (err) {
      res.status(500).json({ 
        success: false,
        message: 'Failed to create ticket'
      });
    }
  }
);

// Get tickets for an event
router.get('/event/:eventId', async (req, res) => {
  try {
    const [tickets] = await req.pool.query(
      `SELECT * FROM tickets 
       WHERE event_id = ? 
       AND (sales_end IS NULL OR sales_end > NOW())`,
      [req.params.eventId]
    );
    
    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch tickets'
    });
  }
});

export default router;