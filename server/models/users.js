import fs from 'fs/promises';
import mime from 'mime-types';
import path from 'path';

class User {
  constructor(pool, uploadPath = './uploads/avatars') {
    if (!pool || typeof pool.query !== 'function') {
      throw new Error('Valid database pool is required');
    }
    
    this.pool = pool;
    this.table = 'users';
    this.uploadPath = uploadPath;

    this.columns = [
      'id', 'username', 'email', 'password', 'full_name', 'profile_picture',
      'phone', 'address', 'role', 'avatar', 'social_id', 'provider',
      'created_at', 'updated_at', 'is_active', 'email_verified'
    ];
    
    this.initializeUploadDirectory();
  }

  // ========== FILE SYSTEM METHODS ==========
  async initializeUploadDirectory() {
    try {
      await fs.mkdir(this.uploadPath, { recursive: true });
    } catch (err) {
      console.error(`Error creating upload directory: ${err.message}`);
      throw err;
    }
  }

  // ========== CRUD OPERATIONS ==========
  async create(userData) {
    const filteredData = this._filterUserData(userData);
    const [result] = await this.pool.query(
      `INSERT INTO ${this.table} SET ?`,
      filteredData
    );
    return result.insertId;
  }

  async findById(id) {
    const [rows] = await this.pool.query(
      `SELECT * FROM ${this.table} WHERE id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  async findByUsername(username) {
    const [rows] = await this.pool.query(
      `SELECT * FROM ${this.table} WHERE username = ?`,
      [username]
    );
    return rows[0] || null;
  }

  async update(id, updateData) {
    const filteredData = this._filterUserData(updateData);
    if (Object.keys(filteredData).length === 0) return false;

    const [result] = await this.pool.query(
      `UPDATE ${this.table} SET ? WHERE id = ?`,
      [filteredData, id]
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

  // ========== PROFILE PICTURE METHODS ==========
  async uploadProfilePicture(userId, file) {
    if (!file?.buffer) throw new Error('Invalid file data');
    
    const filename = `user_${userId}_${Date.now()}${path.extname(file.originalname) || '.png'}`;
    const filePath = path.join(this.uploadPath, filename);

    await fs.writeFile(filePath, file.buffer);
    await this.update(userId, { 
      profile_picture: path.relative(process.cwd(), filePath) 
    });
    
    return this.findById(userId);
  }

  async fetchProfilePicture(userId) {
    const user = await this.findById(userId);
    if (!user?.profile_picture) return null;

    try {
      return {
        buffer: await fs.readFile(user.profile_picture),
        mimeType: mime.lookup(user.profile_picture) || 'application/octet-stream',
        filename: path.basename(user.profile_picture)
      };
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.error(`File not found: ${user.profile_picture}`);
        return null;
      }
      throw error;
    }
  }

  async deleteProfilePicture(userId) {
    const user = await this.findById(userId);
    if (!user?.profile_picture) return false;

    try {
      await fs.unlink(user.profile_picture);
      await this.update(userId, { profile_picture: null });
      return true;
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('Delete error:', error);
      return false;
    }
  }

  // ========== UTILITY METHODS ==========
  _filterUserData(userData) {
    return this.columns.reduce((filtered, key) => {
      if (userData[key] !== undefined) filtered[key] = userData[key];
      return filtered;
    }, {});
  }

  // ========== RELATIONSHIP METHODS ==========
  async getUserBookings(userId) {
    const [bookings] = await this.pool.query(
      `SELECT * FROM bookings WHERE user_id = ?`,
      [userId]
    );
    return bookings;
  }

  // ========== TOKEN-BASED METHODS ==========
  async findByToken(token) {
    const userId = await this._getUserIdByToken(token);
    return userId ? this.findById(userId) : null;
  }

  async updateByToken(token, updateData) {
    const userId = await this._getUserIdByToken(token);
    return userId ? this.update(userId, updateData) : false;
  }

  async _getUserIdByToken(token) {
    const [rows] = await this.pool.query(
      `SELECT user_id FROM tokens WHERE token = ? AND expires_at > NOW()`,
      [token]
    );
    return rows[0]?.user_id || null;
  }
}

export default User;