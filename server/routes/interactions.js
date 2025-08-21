import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Post a comment
router.post('/:eventId/comments', authenticate, async (req, res) => {
  try {
    const { content } = req.body;
    const { eventId } = req.params;
    
    await req.pool.query(
      `INSERT INTO event_interactions 
      (event_id, user_id, type, content) 
      VALUES (?, ?, 'comment', ?)`,
      [eventId, req.user.userId, content]
    );

    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to post comment'
    });
  }
});

// Get all comments for an event
router.get('/:eventId/comments', async (req, res) => {
  try {
    const [comments] = await req.pool.query(
      `SELECT ei.*, u.username 
       FROM event_interactions ei
       JOIN users u ON ei.user_id = u.id
       WHERE ei.event_id = ? AND ei.type = 'comment'
       ORDER BY ei.created_at DESC`,
      [req.params.eventId]
    );
    
    res.json({ success: true, data: comments });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch comments'
    });
  }
});

export default router;