import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { getPool } from '../config/db.js';
import logger from '../utils/logger.js';
import tokenService from './tokenService.js';

class AuthService {
  constructor() {
    this.pool = getPool();
    if (!this.pool || typeof this.pool.query !== 'function') {
      throw new Error('Database pool is not properly initialized');
    }
  }

  async login(username, password, deviceInfo, ipAddress) {
    try {
      this._validateCredentials(username, password);

      const user = await this._findUserByUsernameOrEmail(username);
      this._validateUser(user);
      await this._validatePassword(password, user.password);

      const tokens = await this._generateAuthTokens(user, deviceInfo, ipAddress);
      
      return {
        ...tokens,
        user: this._sanitizeUser(user)
      };
    } catch (error) {
      logger.error(`Login failed for ${username}:`, error);
      throw this._formatAuthError(error);
    }
  }

  async register(username, email, password, role = 'user', deviceInfo, ipAddress) {
    try {
      this._validateRegistrationFields(username, email, password);
      await this._checkExistingUser(username, email);
      this._validateRole(role);

      const hashedPassword = await bcrypt.hash(password, 12);
      const userId = await this._createUser(username, email, hashedPassword, role);
      const newUser = await this._getUserById(userId);
      
      const tokens = await this._generateAuthTokens(newUser, deviceInfo, ipAddress);
      
      return {
        ...tokens,
        user: this._sanitizeUser(newUser)
      };
    } catch (error) {
      logger.error(`Registration failed for ${username}:`, error);
      throw this._formatAuthError(error);
    }
  }

  async loginWithGoogle(credential, deviceInfo, ipAddress) {
    try {
      const payload = await this._verifyGoogleToken(credential);
      const { email, name, picture } = payload;

      let user = await this._findUserByEmail(email);
      if (!user) {
        user = await this._createGoogleUser(name, email, picture);
      }

      const tokens = await this._generateAuthTokens(user, deviceInfo, ipAddress);
      
      return {
        ...tokens,
        user: this._sanitizeUser(user)
      };
    } catch (error) {
      logger.error('Google login failed:', error);
      throw this._formatAuthError(error);
    }
  }

  async logout(refreshTokenId) {
    try {
      if (refreshTokenId) {
        await tokenService.revokeToken(refreshTokenId);
      }
      return { success: true, message: 'Logged out successfully' };
    } catch (error) {
      logger.error('Logout failed:', error);
      throw this._formatAuthError(error);
    }
  }

  async logoutAllDevices(userId) {
    try {
      await tokenService.revokeAllTokensForUser(userId);
      return { success: true, message: 'Logged out from all devices successfully' };
    } catch (error) {
      logger.error(`Logout all failed for user ${userId}:`, error);
      throw this._formatAuthError(error);
    }
  }

  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userExists = await this._verifyUserExists(decoded.id || decoded.userId);
      
      if (!userExists) {
        throw new Error('User not found');
      }

      return { valid: true, user: decoded };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  async refreshToken(oldRefreshToken, deviceInfo, ipAddress) {
    try {
      const tokenData = await tokenService.verifyRefreshToken(oldRefreshToken, deviceInfo, ipAddress);
      if (!tokenData) {
        throw new Error('Invalid refresh token');
      }

      const accessToken = tokenService.generateAccessToken(tokenData.user); // Remove 'await'
      const refreshTokenResult = await tokenService.generateRefreshToken(
        tokenData.user,
        deviceInfo,
        ipAddress
      );

      await tokenService.revokeToken(tokenData.token.id);

      return {
        accessToken,
        refreshToken: refreshTokenResult.token,
        user: tokenData.user
      };
    } catch (error) {
      logger.error('Refresh token failed:', error);
      throw this._formatAuthError(error);
    }
  }

  async getUserSessions(userId) {
    try {
      return await tokenService.getUserRefreshTokens(userId);
    } catch (error) {
      logger.error(`Failed to get sessions for user ${userId}:`, error);
      throw this._formatAuthError(error);
    }
  }

  // ========== PRIVATE HELPER METHODS ==========

  async _findUserByUsernameOrEmail(identifier) {
    const [users] = await this.pool.query(
      'SELECT id, username, email, password, role FROM users WHERE username = ? OR email = ? LIMIT 1',
      [identifier, identifier]
    );
    return users[0];
  }

  async _findUserByEmail(email) {
    const [users] = await this.pool.query(
      'SELECT id, username, email, avatar, role FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return users[0];
  }

  async _createUser(username, email, password, role) {
    const [result] = await this.pool.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      [username, email, password, role]
    );
    return result.insertId;
  }

  async _createGoogleUser(name, email, picture) {
    const [result] = await this.pool.query(
      'INSERT INTO users (username, email, avatar, role) VALUES (?, ?, ?, ?)',
      [name, email, picture, 'user']
    );
    return {
      id: result.insertId,
      username: name,
      email,
      avatar: picture,
      role: 'user'
    };
  }

  async _getUserById(id) {
    const [users] = await this.pool.query(
      'SELECT id, username, email, role FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    if (!users?.length) {
      throw new Error('User not found');
    }
    return users[0];
  }

  async _verifyUserExists(userId) {
    const [users] = await this.pool.query(
      'SELECT id FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    return users.length > 0;
  }

  async _checkExistingUser(username, email) {
    const [existingUsers] = await this.pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username, email]
    );
    if (existingUsers?.length) {
      throw new Error('Username or email already exists');
    }
  }

  async _verifyGoogleToken(credential) {
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    return ticket.getPayload();
  }

  
  async _generateAuthTokens(user, deviceInfo, ipAddress) {
    const accessToken = tokenService.generateAccessToken(user); // Remove 'await' since it's synchronous
    const refreshTokenResult = await tokenService.generateRefreshToken(
      user,
      deviceInfo,
      ipAddress
    );
    return {
      accessToken,
      refreshToken: refreshTokenResult.token
    };
  }

  _validateCredentials(username, password) {
    if (!username || !password) {
      throw new Error('Username and password are required');
    }
  }

  _validateRegistrationFields(username, email, password) {
    if (!username || !email || !password) {
      throw new Error('All fields are required');
    }
  }

  _validateUser(user) {
    if (!user) {
      throw new Error('Invalid credentials');
    }
  }

  _validatePassword(inputPassword, storedHash) {
    if (!bcrypt.compareSync(inputPassword, storedHash)) {
      throw new Error('Invalid credentials');
    }
  }

  _validateRole(role) {
    const validRoles = ['user', 'organizer'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role. Allowed roles: ${validRoles.join(', ')}`);
    }
  }

  _sanitizeUser(user) {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  _formatAuthError(error) {
    // Don't expose sensitive error details in production
    if (process.env.NODE_ENV === 'production') {
      switch(error.message) {
        case 'Invalid credentials':
        case 'User not found':
          return new Error('Invalid credentials');
        default:
          return new Error('Authentication failed');
      }
    }
    return error;
  }
}

const authService = new AuthService();
export default authService;