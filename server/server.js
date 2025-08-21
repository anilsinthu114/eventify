import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { createRequire } from 'module';
import logger from './utils/logger.js';

dotenv.config();


const require = createRequire(import.meta.url);
const { pool, checkDatabaseHealth } = await import('./config/db.js');
const errorHandler = await import('./middleware/errorHandler.js').then(m => m.default);
const authRoutes = await import('./routes/authRoutes.js').then(m => m.default);
const eventRoutes = await import('./routes/eventRoutes.js').then(m => m.default);
// const imageRoutes = await import('./routes/imageRoutes.js').then(m => m.default);
const userRoutes = await import('./routes/userRoutes.js').then(m => m.default);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https://*'],
      connectSrc: ["'self'", process.env.FRONTEND_URL]
    }
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

const corsOptions = {
  origin: [
    'http://localhost:3000', 
    'http://localhost:5173', 
    process.env.FRONTEND_URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later'
});

app.use(limiter);


app.use((req, res, next) => {
  req.pool = pool;
  next();
});

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));


app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/users', userRoutes);
// app.use('/api/images', imageRoutes);


app.get('/health', async (req, res) => {
  try {
    const dbHealth = await checkDatabaseHealth();
    const status = dbHealth.status === 'healthy' ? 'UP' : 'DEGRADED';
    
    res.status(status === 'UP' ? 200 : 503).json({ 
      status,
      database: dbHealth,
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(503).json({ 
      status: 'DOWN',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});


app.get('/', (req, res) => {
  res.json({
    message: 'Event Management API',
    version: require('./package.json').version,
    status: 'operational',
    documentation: `${req.protocol}://${req.get('host')}/api-docs`
  });
});


app.use((req, res) => {
  res.status(404).json({ 
    error: 'Resource not found',
    path: req.originalUrl
  });
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
});

const shutdown = async () => {
  logger.info('Shutting down server gracefully...');
  
  server.close(async () => {
    try {
      await pool.end();
      logger.info('Database connections closed');
      process.exit(0);
    } catch (err) {
      logger.error('Error during shutdown:', err);
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forcing shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);