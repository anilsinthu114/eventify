import createError from 'http-errors';

class EventService {
  constructor(eventModel) {
    this.eventModel = eventModel;
  }

  async getEvents(filters = {}, pagination = { page: 1, limit: 10 }) {
    try {
      const page = Math.max(1, parseInt(pagination.page));
      const limit = Math.min(100, Math.max(1, parseInt(pagination.limit)));
      const offset = (page - 1) * limit;

      const events = await this.eventModel.findAll(filters, { limit, offset });
      const total = await this.eventModel.count(filters);

      return {
        events,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  async getEventById(id) {
    try {
      return await this.eventModel.findById(id);
    } catch (error) {
      throw error;
    }
  }

  async createEvent(eventData, userId) {
    try {
      const requiredFields = ['title', 'start_date', 'location'];
      const missingFields = requiredFields.filter(field => !eventData[field]);
      
      if (missingFields.length > 0) {
        throw createError(400, `Missing required fields: ${missingFields.join(', ')}`);
      }

      const eventId = await this.eventModel.create({
        ...eventData,
        organizer_id: userId
      });

      return await this.eventModel.findById(eventId);
    } catch (error) {
      throw error;
    }
  }

  async updateEvent(eventId, updateData, userId) {
    try {
      const { organizer_id, id, ...safeUpdateData } = updateData;
      return await this.eventModel.update(eventId, safeUpdateData);
    } catch (error) {
      throw error;
    }
  }

  async deleteEvent(eventId, userId) {
    try {
      return await this.eventModel.delete(eventId);
    } catch (error) {
      throw error;
    }
  }
}

export default EventService;