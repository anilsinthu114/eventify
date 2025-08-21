import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getPool } from '../config/db.js';

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = '1h'; // 1 hour
const REFRESH_TOKEN_EXPIRY_DAYS = 7; // 7 days

class TokenService {
  constructor(pool) {
    this.pool = pool;
  }

  // Generate access token (JWT)
  generateAccessToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
  }

  async generateRefreshToken(user, deviceInfo, ipAddress) {
    try {
      const token = uuidv4();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

      // Hash the token before storing
      const tokenHash = await bcrypt.hash(token, SALT_ROUNDS);

      // Stringify deviceInfo if it's an object
      const deviceInfoString = typeof deviceInfo === 'object' 
        ? JSON.stringify(deviceInfo) 
        : deviceInfo;

      const [result] = await this.pool.query(
        `INSERT INTO refresh_tokens 
         (user_id, token_hash, device_info, ip_address, expires_at, revoked) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user.id, tokenHash, deviceInfoString, ipAddress, expiresAt, false]
      );

      if (!result || !result.insertId) {
        throw new Error('Failed to insert refresh token');
      }

      return {
        token, // The plaintext token to send to client
        id: result.insertId,
        expiresAt,
      };
    } catch (error) {
      console.error('Error generating refresh token:', error);
      throw new Error('Failed to generate refresh token');
    }
  }

  // Verify refresh token and return user if valid
  async verifyRefreshToken(token, deviceInfo, ipAddress) {
    // Find token in database
    const [tokens] = await this.pool.query(
      `SELECT * FROM refresh_tokens 
       WHERE expires_at > NOW() AND revoked = FALSE`
    );

    // Check each token (since we can't decrypt the hash)
    for (const dbToken of tokens) {
      const isValid = await bcrypt.compare(token, dbToken.token_hash);
      if (isValid) {
        // Verify device and IP if needed
        if (deviceInfo && dbToken.device_info !== deviceInfo) continue;
        if (ipAddress && dbToken.ip_address !== ipAddress) continue;

        // Get user information
        const [users] = await this.pool.query(
          `SELECT id, username, email, role FROM users WHERE id = ?`,
          [dbToken.user_id]
        );

        if (users.length === 0) return null;

        return {
          token: dbToken,
          user: users[0],
        };
      }
    }

    return null;
  }

  // Revoke a refresh token (mark as revoked)
  async revokeToken(tokenId, replacedByTokenId = null) {
    await this.pool.query(
      `UPDATE refresh_tokens 
       SET revoked = TRUE, replaced_by_token_id = ? 
       WHERE id = ?`,
      [replacedByTokenId, tokenId]
    );
  }

  // Revoke all refresh tokens for a user
  async revokeAllTokensForUser(userId) {
    await this.pool.query(
      `UPDATE refresh_tokens 
       SET revoked = TRUE 
       WHERE user_id = ? AND revoked = FALSE`,
      [userId]
    );
  }

  // Get all active refresh tokens for a user
  async getUserRefreshTokens(userId) {
    const [tokens] = await this.pool.query(
      `SELECT id, device_info, ip_address, created_at, expires_at 
       FROM refresh_tokens 
       WHERE user_id = ? AND revoked = FALSE AND expires_at > NOW()`,
      [userId]
    );
    return tokens;
  }
}

const tokenService = new TokenService(getPool());

export default tokenService;