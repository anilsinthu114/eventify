import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import logger from '../utils/logger.js';

// Initialize environment variables first
dotenv.config();

// Database configuration with defaults
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'event_management',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  timezone: '+00:00',
  namedPlaceholders: true,
  decimalNumbers: true,
  supportBigNumbers: true,
  bigNumberStrings: true
};

// Database connection state
let pool;
let isConnected = false;

/**
 * Creates a mock pool for graceful degradation
 */
function createMockPool() {
  return {
    getConnection: async () => {
      throw new Error('Database not available');
    },
    query: async () => {
      throw new Error('Database not available');
    },
    execute: async () => {
      throw new Error('Database not available');
    },
    end: async () => {
      logger.warn('Attempted to close mock database pool');
    }
  };
}

/**
 * Initializes and exports the database connection pool
 */
async function initializeDatabase() {
  if (pool) {
    logger.warn('Database pool already initialized');
    return pool;
  }

  try {
    pool = mysql.createPool(dbConfig);
    
    // Test connection
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    
    isConnected = true;
    logger.info('✅ Database pool initialized successfully');
    return pool;
  } catch (error) {
    isConnected = false;
    pool = createMockPool();
    logger.error('❌ Failed to initialize database pool:', error.message);
    
    // In production, attempt to reconnect periodically
    if (process.env.NODE_ENV === 'production') {
      setTimeout(initializeDatabase, 5000);
    }
    throw error;
  }
}

/**
 * Gets the database pool instance
 */
function getDatabasePool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initializeDatabase() first');
  }
  return pool;
}

/**
 * Closes all connections in the pool
 */
async function closeDatabasePool() {
  if (!pool) return;

  try {
    if (typeof pool.end === 'function') {
      await pool.end();
      logger.info('Database pool closed gracefully');
    }
  } catch (error) {
    logger.error('Error closing database pool:', error);
  } finally {
    pool = null;
    isConnected = false;
  }
}

/**
 * Checks database connection health
 */
async function checkDatabaseHealth() {
  if (!isConnected || !pool) {
    return { 
      status: 'disconnected', 
      message: 'Database not connected' 
    };
  }

  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return { 
      status: 'healthy', 
      message: 'Database connection is healthy'
    };
  } catch (error) {
    isConnected = false;
    return { 
      status: 'unhealthy', 
      message: 'Database connection failed',
      error: error.message
    };
  }
}

// Graceful shutdown handler
const handleShutdown = async (signal) => {
  logger.info(`\n🛑 Received ${signal}. Closing database connections...`);
  await closeDatabasePool();
  process.exit(0);
};

// Setup shutdown hooks
process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

// Initialize immediately and export the pool
const databasePool = await initializeDatabase().catch(() => createMockPool());

export default databasePool;
export {
  checkDatabaseHealth, closeDatabasePool as closePool, getDatabasePool as getPool, isConnected
};
