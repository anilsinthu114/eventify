import { Router } from 'express';
import createError from 'http-errors';
import jwt from 'jsonwebtoken';

class EventController {
  constructor(eventService) {
    this.eventService = eventService;
    this.router = Router();
    this.initializeRoutes();
  }

  initializeRoutes() {
    this.router.get('/', this.getEvents.bind(this));
    this.router.get('/:id', this.getEventDetails.bind(this));
    this.router.post('/', this.createEvent.bind(this));
    this.router.put('/:id', this.updateEvent.bind(this));
    this.router.delete('/:id', this.deleteEvent.bind(this));
  }

  // Helper: Extract device info from request
  getDeviceInfo(req) {
    return {
      userAgent: req.headers['user-agent'],
      deviceType: req.device?.type || 'desktop',
      os: req.device?.os || 'unknown',
      browser: req.device?.browser || 'unknown',
      isMobile: req.device?.isMobile || false,
      isTablet: req.device?.isTablet || false,
      isDesktop: req.device?.isDesktop || false,
      ip: req.ip
    };
  }

  // Helper: Authenticate and attach user to req
  async authenticate(req) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(' ')[1];
    if (!token) throw createError(401, 'Authentication token is required');
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw createError(401, 'Token has expired');
      }
      if (error.name === 'JsonWebTokenError') {
        throw createError(401, 'Invalid authentication token');
      }
      throw createError(500, 'Authentication failed');
    }
  }

  // Helper: Check user role
  authorizeRoles(req, ...allowedRoles) {
    if (!req.user?.role) throw createError(403, 'User role not found');
    if (!allowedRoles.includes(req.user.role)) {
      throw createError(403, 'Insufficient permissions for this action');
    }
  }

  // Helper: Check if user is event organizer or admin
  async isEventOrganizer(req) {
    const eventId = req.params.id;
    if (!eventId) throw createError(400, 'Event ID is required');
    const event = await this.eventService.getEventById(eventId);
    if (!event) throw createError(404, 'Event not found');
    if (event.organizer_id !== req.user.userId && req.user.role !== 'admin') {
      throw createError(403, 'Not authorized to modify this event');
    }
    req.event = event;
  }

  // Helper: Validate event body (basic, since no express-validator)
  validateEventBody(body) {
    const requiredFields = ['title', 'start_date', 'location'];
    const missingFields = requiredFields.filter(field => !body[field]);
    if (missingFields.length > 0) {
      throw createError(400, `Missing required fields: ${missingFields.join(', ')}`);
    }
  }

  async getEvents(req, res, next) {
    try {
      const result = await this.eventService.getEvents(req.query, {
        page: req.query.page,
        limit: req.query.limit
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getEventDetails(req, res, next) {
    try {
      const event = await this.eventService.getEventById(req.params.id);
      res.json(event);
    } catch (error) {
      next(error);
    }
  }

  async createEvent(req, res, next) {
    try {
      await this.authenticate(req);
      this.authorizeRoles(req, 'organizer', 'admin');
      this.validateEventBody(req.body);

      const event = await this.eventService.createEvent(
        { ...req.body, deviceInfo: this.getDeviceInfo(req) },
        req.user.userId
      );
      res.status(201).json(event);
    } catch (error) {
      next(error);
    }
  }

  async updateEvent(req, res, next) {
    try {
      await this.authenticate(req);
      await this.isEventOrganizer(req);
      this.validateEventBody(req.body);

      const updatedEvent = await this.eventService.updateEvent(
        req.params.id,
        req.body,
        req.user.userId
      );
      res.json(updatedEvent);
    } catch (error) {
      next(error);
    }
  }

  async deleteEvent(req, res, next) {
    try {
      await this.authenticate(req);
      await this.isEventOrganizer(req);

      await this.eventService.deleteEvent(req.params.id, req.user.userId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async findAllWithTickets(filters, { limit, offset }) {
    let sql = `
      SELECT e.*, 
             t.id AS ticket_id, t.name AS ticket_name, t.price, t.quantity, 
             t.sales_start, t.sales_end
      FROM events e
      LEFT JOIN tickets t ON e.id = t.event_id
      ORDER BY e.id ASC
      LIMIT ? OFFSET ?`;
  
    const [rows] = await this.pool.query(sql, [limit, offset]);
    return this._groupEventsWithTickets(rows);
  }
  
  async findByIdWithTickets(id) {
    const sql = `
      SELECT e.*, 
             t.id AS ticket_id, t.name AS ticket_name, t.price, t.quantity, 
             t.sales_start, t.sales_end
      FROM events e
      LEFT JOIN tickets t ON e.id = t.event_id
      WHERE e.id = ?`;
    const [rows] = await this.pool.query(sql, [id]);
    return this._groupEventsWithTickets(rows)[0];
  }
  
  // Helper: Group tickets under their event
  _groupEventsWithTickets(rows) {
    const eventsMap = {};
    rows.forEach(r => {
      if (!eventsMap[r.id]) {
        eventsMap[r.id] = {
          id: r.id,
          title: r.title,
          description: r.description,
          start_time: r.start_time,
          end_time: r.end_time,
          location: r.location,
          category: r.category,
          image_url: r.image_url,
          organizer_id: r.organizer_id,
          created_at: r.created_at,
          updated_at: r.updated_at,
          tickets: []
        };
      }
      if (r.ticket_id) {
        eventsMap[r.id].tickets.push({
          ticket_id: r.ticket_id,
          ticket_name: r.ticket_name,
          price: r.price,
          quantity: r.quantity,
          sales_start: r.sales_start,
          sales_end: r.sales_end
        });
      }
    });
    return Object.values(eventsMap);
  }
  
}

export default EventController;