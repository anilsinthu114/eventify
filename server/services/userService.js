class UserService {
  constructor(userModel) {
    if (!userModel) {
      throw new Error('User model is required');
    }
    this.userModel = userModel;
  }

  // Get user by ID with sanitization
  async getUserById(id) {
    this._validateId(id);
    const user = await this.userModel.findById(id);
    this._validateUserExists(user);
    return this._sanitizeUser(user);
  }

  // Get user by username with sanitization
  async getUserByName(username) {
    this._validateUsername(username);
    const user = await this.userModel.findByUsername(username);
    this._validateUserExists(user);
    return this._sanitizeUser(user);
  }

  // Update user information
  async updateUser(id, updateData) {
    this._validateId(id);
    const allowedUpdates = this._filterUpdateData(updateData);
    
    const updated = await this.userModel.update(id, allowedUpdates);
    if (!updated) throw new Error('User update failed');
    
    return this.getUserById(id);
  }

  // Get all users with optional filters
  async getAllUsers(filters = {}) {
    const users = await this.userModel.findAll(filters);
    return users.map(this._sanitizeUser);
  }

  // Get user bookings
  async getUserBookings(userId) {
    this._validateId(userId);
    return this.userModel.getUserBookings(userId);
  }

  // Change user password
  async changePassword(userId, currentPassword, newPassword) {
    this._validateId(userId);
    this._validatePasswordInput(currentPassword, newPassword);
    
    const user = await this.userModel.findById(userId);
    this._validateUserExists(user);
    
    await this._verifyCurrentPassword(currentPassword, user.password);
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const updated = await this.userModel.update(userId, { password: hashedPassword });
    
    if (!updated) throw new Error('Password update failed');
    return true;
  }

  // Handle profile picture updates
  async updateProfilePicture(userId, file) {
    this._validateId(userId);
    this._validateFile(file);
    
    const currentUser = await this.userModel.findById(userId);
    this._validateUserExists(currentUser);
    
    const updated = await this.userModel.update(userId, { 
      profile_picture: file.filename 
    });
    
    if (!updated) throw new Error('Profile picture update failed');
    
    return { 
      profile_picture: file.filename,
      previous_picture: currentUser?.profile_picture || null
    };
  }

  // ========== PRIVATE HELPER METHODS ==========
  
  _sanitizeUser(user) {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  _validateId(id) {
    if (!id) throw new Error('User ID is required');
  }

  _validateUsername(username) {
    if (!username) throw new Error('Username is required');
  }

  _validateUserExists(user) {
    if (!user) throw new Error('User not found');
  }

  _validateFile(file) {
    if (!file) throw new Error('File is required');
  }

  _validatePasswordInput(currentPassword, newPassword) {
    if (!currentPassword || !newPassword) {
      throw new Error('Both current and new password are required');
    }
  }

  _filterUpdateData(updateData) {
    const { 
      id: _, 
      password, 
      role, 
      is_active, 
      email_verified, 
      provider, 
      ...allowedUpdates 
    } = updateData;
    
    if (Object.keys(allowedUpdates).length === 0) {
      throw new Error('No valid fields to update');
    }
    
    return allowedUpdates;
  }

  async _verifyCurrentPassword(inputPassword, storedHash) {
    const isMatch = await bcrypt.compare(inputPassword, storedHash);
    if (!isMatch) throw new Error('Current password is incorrect');
  }
}

export default UserService;