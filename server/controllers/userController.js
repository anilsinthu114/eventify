import { deleteFile, getFileURL } from '../middleware/fileUpload.js';

// controllers/userController.js
export default class UserController {
  constructor(userService) {
    this.userService = userService;
    this.getProfile = this.getProfile.bind(this);
    this.updateProfile = this.updateProfile.bind(this);
    this.getUserBookings = this.getUserBookings.bind(this);
    this.changePassword = this.changePassword.bind(this);
  }

  // Helper to get user ID from authenticated request
  _getUserId(req) {
    return req.user?.id || req.user?.userId || null;
  }

  // Get user profile
  async getProfile(req, res) {
    try {
      const userId = this._getUserId(req);
      console.debug('[UserController] getProfile called for userId:', userId);
      // console.debug('[UserController] updateProfile called for userId:', userId);
      console.debug('[UserController] getProfile: req.body =', req.body);
      console.debug('[UserController] getProfile: req.file =', req.file);
      if (!userId) return this._unauthorized(res);
      const user = await this.userService.getUserById(userId);
      console.log('[UserController] Retrieved user:', user);

      if (!user) return this._notFound(res, 'User not found');

      // Add profile picture URL if exists
      if (user.profile_picture) {
        user.profile_picture_url = getFileURL(user.profile_picture, 'avatars');
        console.debug('[UserController] Set profile_picture_url:', user.profile_picture_url);
        // Optionally keep the file name for debugging
        console.debug('[UserController] profile_picture file:', user.profile_picture);
        delete user.profile_picture;
      }

      res.json({ success: true, data: user });
    } catch (error) {
      this._handleError(res, error, 'Failed to get profile');
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const userId = this._getUserId(req);
      console.debug('[UserController] updateProfile called for userId:', userId);
      console.debug('[User Controller] : Requested Fields of Update User: ', req.body);
      console.debug('[User Controller] : file _ profile_picture :', req.file);
      if (!userId) return this._unauthorized(res);

      // Handle file upload if exists
      if (req.file) {
        console.debug('[UserController] New profile_picture file uploaded:', req.file.filename);
        const currentUser = await this.userService.getUserById(userId);
        if (currentUser?.profile_picture) {
          console.debug('[UserController] Deleting old profile_picture file:', currentUser.profile_picture);
          deleteFile(currentUser.profile_picture, 'avatars');
        }
        req.body.profile_picture = req.file.filename;
        console.log('[UserController] Set new profile_picture in req.body:', req.body.profile_picture);
      }

      const updated = await this.userService.updateUser(userId, req.body);
      console.debug('[UserController] User update result:', updated);
      if (!updated) return this._notFound(res, 'User not found');

      const updatedUser = await this.userService.getUserById(userId);
      if (updatedUser?.profile_picture) {
        updatedUser.profile_picture_url = getFileURL(updatedUser.profile_picture, 'avatars');
        console.debug('[UserController] Updated profile_picture_url:', updatedUser.profile_picture_url);
        // Optionally keep the file name for debugging
        console.debug('[UserController] Updated profile_picture file:', updatedUser.profile_picture);
        delete updatedUser.profile_picture;
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedUser
      });
    } catch (error) {
      this._handleError(res, error, 'Failed to update profile');
    }
  }

  // Get user bookings
  async getUserBookings(req, res) {
    try {
      const userId = this._getUserId(req);
      console.debug('[UserController] getUserBookings called for userId:', userId);
      if (!userId) return this._unauthorized(res);

      const bookings = await this.userService.getUserBookings(userId);
      console.log('[UserController] User bookings:', bookings);
      res.json({ success: true, data: bookings });
    } catch (error) {
      this._handleError(res, error, 'Failed to get bookings');
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const userId = this._getUserId(req);
      console.debug('[UserController] changePassword called for userId:', userId);
      if (!userId) return this._unauthorized(res);

      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        console.log('[UserController] Missing currentPassword or newPassword');
        return res.status(400).json({
          success: false,
          message: 'Both current and new password are required'
        });
      }

      await this.userService.changePassword(userId, currentPassword, newPassword);
      console.debug('[UserController] Password changed for userId:', userId);
      res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
      this._handleError(res, error, 'Failed to change password');
    }
  }

  // Utility methods
  _unauthorized(res) {
    console.debug('[UserController] Unauthorized access attempt');
    res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  _notFound(res, message = 'Resource not found') {
    console.debug('[UserController] Not found:', message);
    res.status(404).json({
      success: false,
      message
    });
  }

  _handleError(res, error, defaultMessage) {
    console.error('[UserController] Error:', error);
    const status = error.message === 'User not found' ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message || defaultMessage
    });
  }
}