


import { Router } from 'express';
import pool from '../config/db.js';
import EventController from '../controllers/eventController.js';
import EventModel from '../models/event.js';
import EventService from '../services/eventService.js';

const eventModel = new EventModel(pool);
const eventService = new EventService(eventModel);
const eventController = new EventController(eventService);

const router = Router();

// Mount the controller's router
router.use('/', eventController.router);

export default router;