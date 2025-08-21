class Event {
  constructor(pool) {
    this.pool = pool;
    this.table = 'events';
  }

  async create(eventData) {
    const [result] = await this.pool.query(
      `INSERT INTO ${this.table} SET ?`,
      eventData
    );
    return result.insertId;
  }

  async findById(id) {
    const [rows] = await this.pool.query(
      `SELECT * FROM ${this.table} WHERE id = ?`,
      [id]
    );
    return rows[0];
  }

  async findAll(filters = {}, options = {}) {
    let query = `SELECT * FROM ${this.table} WHERE 1=1`;
    const params = [];

    if (filters.category) {
      query += ` AND category = ?`;
      params.push(filters.category);
    }
    if (filters.organizer_id) {
      query += ` AND organizer_id = ?`;
      params.push(filters.organizer_id);
    }
    if (filters.is_online !== undefined) {
      query += ` AND is_online = ?`;
      params.push(filters.is_online);
    }
    if (filters.is_private !== undefined) {
      query += ` AND is_private = ?`;
      params.push(filters.is_private);
    }
    if (filters.start_date) {
      query += ` AND start_date >= ?`;
      params.push(filters.start_date);
    }
    if (filters.end_date) {
      query += ` AND end_date <= ?`;
      params.push(filters.end_date);
    }

    // Pagination
    if (options.limit) {
      query += ` LIMIT ?`;
      params.push(Number(options.limit));
      if (options.offset) {
        query += ` OFFSET ?`;
        params.push(Number(options.offset));
      }
    }

    const [rows] = await this.pool.query(query, params);
    return rows;
  }

  async count(filters = {}) {
    let query = `SELECT COUNT(*) as count FROM ${this.table} WHERE 1=1`;
    const params = [];

    if (filters.category) {
      query += ` AND category = ?`;
      params.push(filters.category);
    }
    if (filters.organizer_id) {
      query += ` AND organizer_id = ?`;
      params.push(filters.organizer_id);
    }
    if (filters.is_online !== undefined) {
      query += ` AND is_online = ?`;
      params.push(filters.is_online);
    }
    if (filters.is_private !== undefined) {
      query += ` AND is_private = ?`;
      params.push(filters.is_private);
    }
    if (filters.start_date) {
      query += ` AND start_date >= ?`;
      params.push(filters.start_date);
    }
    if (filters.end_date) {
      query += ` AND end_date <= ?`;
      params.push(filters.end_date);
    }

    const [rows] = await this.pool.query(query, params);
    return rows[0]?.count || 0;
  }

  async update(id, updateData) {
    const [result] = await this.pool.query(
      `UPDATE ${this.table} SET ? WHERE id = ?`,
      [updateData, id]
    );
    return result.affectedRows > 0;
  }

  async delete(id) {
    const [result] = await this.pool.query(
      `DELETE FROM ${this.table} WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }
}

export default Event;