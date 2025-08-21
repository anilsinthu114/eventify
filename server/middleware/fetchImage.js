import crypto from 'crypto';
import fs from 'fs';
import mime from 'mime-types';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Constants
const UPLOADS_DIR = path.join(__dirname, '../uploads');
const DEFAULT_IMAGES = {
  avatar: path.join(__dirname, '../utils/dummyImages/default-avatar.jpg'),
  event: path.join(__dirname, '../utils/dummyImages/default-event.jpg'),
  image: path.join(__dirname, '../utils/dummyImages/default-image.jpg')
};
const VALID_IMAGE_TYPES = ['images', 'avatars', 'events'];
const VALID_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 1000; // Max entries in cache

// Enhanced cache with LRU eviction
class ImageCache {
  constructor() {
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return null;
    const entry = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, entry); // Move to end to mark as recently used
    return entry;
  }

  set(key, value) {
    if (this.cache.size >= MAX_CACHE_SIZE) {
      // Delete oldest entry
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }

  has(key) {
    return this.cache.has(key);
  }
}

const fileCache = new ImageCache();

// Security helper functions
const sanitizeFilename = (filename) => {
  return filename.replace(/[^a-zA-Z0-9\-._]/g, '').substring(0, 255);
};

const validateImageType = (type) => {
  return VALID_IMAGE_TYPES.includes(type);
};

const validateImageExtension = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  return VALID_IMAGE_EXTENSIONS.includes(ext);
};

// File system helpers with better error handling
const safeFileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    console.error(`File existence check failed for ${filePath}:`, error);
    return false;
  }
};

const safeGetFileStats = (filePath) => {
  try {
    return fs.statSync(filePath);
  } catch (error) {
    console.error(`Failed to get file stats for ${filePath}:`, error);
    return null;
  }
};

// Image processing helper
const processImage = async (filePath, options = {}) => {
  try {
    let pipeline = sharp(filePath);

    if (options.width || options.height) {
      pipeline = pipeline.resize(options.width, options.height, {
        fit: sharp.fit.inside,
        withoutEnlargement: true
      });
    }

    if (options.quality) {
      pipeline = pipeline.jpeg({ quality: options.quality })
                      .png({ quality: options.quality });
    }

    return await pipeline.toBuffer();
  } catch (error) {
    console.error('Image processing failed:', error);
    throw error;
  }
};

// Main middleware with enhanced features
export const fetchImage = (req, res, next) => {
  (async () => {
    try {
      const { type = 'images', filename } = req.params;
      const { width, height, quality } = req.query;

      // Validate inputs
      if (!filename) {
        return res.status(400).json({ error: 'Filename is required' });
      }

      const sanitizedFilename = sanitizeFilename(filename);
      if (sanitizedFilename !== filename) {
        return res.status(400).json({ error: 'Invalid filename' });
      }

      if (!validateImageType(type)) {
        return res.status(400).json({ error: 'Invalid image type' });
      }

      if (!validateImageExtension(filename)) {
        return res.status(400).json({ error: 'Invalid image extension' });
      }

      // Get file path
      const filePath = path.join(UPLOADS_DIR, type, sanitizedFilename);
      const cacheKey = `${type}/${sanitizedFilename}?width=${width}&height=${height}&quality=${quality}`;

      // Check cache first
      const cached = fileCache.get(cacheKey);
      if (cached) {
        const { buffer, contentType, headers } = cached;
        res.set(headers);
        res.type(contentType).send(buffer);
        return;
      }

      // Check if file exists
      if (!safeFileExists(filePath)) {
        const defaultType = type === 'avatars' ? 'avatar' : type === 'events' ? 'event' : 'image';
        const defaultPath = DEFAULT_IMAGES[defaultType];
        
        if (safeFileExists(defaultPath)) {
          return res.sendFile(defaultPath);
        }
        return res.status(404).json({ error: 'Image not found' });
      }

      // Get file stats for cache headers
      const fileStats = safeGetFileStats(filePath);
      if (!fileStats) {
        return res.status(500).json({ error: 'Error reading file' });
      }

      // Prepare cache headers
      const etag = crypto.createHash('md5').update(`${filePath}-${fileStats.mtimeMs}`).digest('hex');
      const headers = {
        'Cache-Control': 'public, max-age=86400', // 24 hours
        'ETag': etag,
        'Last-Modified': fileStats.mtime.toUTCString()
      };

      // Check client cache
      const ifNoneMatch = req.get('If-None-Match');
      const ifModifiedSince = req.get('If-Modified-Since');

      if (ifNoneMatch === etag || (ifModifiedSince && fileStats.mtime <= new Date(ifModifiedSince))) {
        return res.status(304).end(); // Not Modified
      }

      // Process image if needed
      let buffer;
      let contentType = mime.lookup(filePath) || 'application/octet-stream';

      if (width || height || quality) {
        try {
          buffer = await processImage(filePath, {
            width: width ? parseInt(width) : null,
            height: height ? parseInt(height) : null,
            quality: quality ? parseInt(quality) : 80
          });
        } catch (error) {
          console.error('Image processing error:', error);
          buffer = fs.readFileSync(filePath); // Fallback to original
        }
      } else {
        buffer = fs.readFileSync(filePath);
      }

      // Cache the processed image
      fileCache.set(cacheKey, {
        buffer,
        contentType,
        headers
      });

      // Send response
      res.set(headers);
      res.type(contentType).send(buffer);

    } catch (error) {
      console.error('Error in fetchImage middleware:', error);
      next(error);
    }
  })();
};

// Thumbnail generation middleware
export const fetchThumbnail = (req, res, next) => {
  (async () => {
    try {
      const { type = 'images', filename } = req.params;
      const size = parseInt(req.query.size) || 200;

      // Validate inputs
      if (!filename) {
        return res.status(400).json({ error: 'Filename is required' });
      }

      const sanitizedFilename = sanitizeFilename(filename);
      if (!validateImageType(type) || !validateImageExtension(filename)) {
        return res.status(400).json({ error: 'Invalid request' });
      }

      // Get file path
      const filePath = path.join(UPLOADS_DIR, type, sanitizedFilename);
      const cacheKey = `thumb_${type}/${sanitizedFilename}?size=${size}`;

      // Check cache first
      const cached = fileCache.get(cacheKey);
      if (cached) {
        const { buffer, contentType, headers } = cached;
        res.set(headers);
        res.type(contentType).send(buffer);
        return;
      }

      // Check if file exists
      if (!safeFileExists(filePath)) {
        const defaultType = type === 'avatars' ? 'avatar' : type === 'events' ? 'event' : 'image';
        const defaultPath = DEFAULT_IMAGES[defaultType];
        
        if (safeFileExists(defaultPath)) {
          return res.sendFile(defaultPath);
        }
        return res.status(404).json({ error: 'Image not found' });
      }

      // Generate thumbnail
      const buffer = await sharp(filePath)
        .resize(size, size, {
          fit: sharp.fit.cover,
          position: sharp.strategy.entropy
        })
        .jpeg({ quality: 80 })
        .toBuffer();

      // Cache headers
      const headers = {
        'Cache-Control': 'public, max-age=86400' // 24 hours
      };

      // Cache the thumbnail
      fileCache.set(cacheKey, {
        buffer,
        contentType: 'image/jpeg',
        headers
      });

      // Send response
      res.set(headers);
      res.type('image/jpeg').send(buffer);

    } catch (error) {
      console.error('Error in fetchThumbnail middleware:', error);
      next(error);
    }
  })();
};

// Image info endpoint
export const getImageInfo = (req, res, next) => {
  (async () => {
    try {
      const { type = 'images', filename } = req.params;

      // Validate inputs
      if (!filename || !validateImageType(type) || !validateImageExtension(filename)) {
        return res.status(400).json({ error: 'Invalid request' });
      }

      const sanitizedFilename = sanitizeFilename(filename);
      const filePath = path.join(UPLOADS_DIR, type, sanitizedFilename);

      if (!safeFileExists(filePath)) {
        return res.status(404).json({ error: 'Image not found' });
      }

      const stats = safeGetFileStats(filePath);
      if (!stats) {
        return res.status(500).json({ error: 'Error reading file' });
      }

      const metadata = await sharp(filePath).metadata();
      const ext = path.extname(filename).toLowerCase();

      res.json({
        filename: sanitizedFilename,
        type,
        size: stats.size,
        dimensions: {
          width: metadata.width,
          height: metadata.height
        },
        format: metadata.format,
        created: stats.birthtime,
        modified: stats.mtime,
        extension: ext
      });

    } catch (error) {
      console.error('Error in getImageInfo middleware:', error);
      next(error);
    }
  })();
};

// List images endpoint with pagination
export const listImages = (req, res, next) => {
  (async () => {
    try {
      const { type = 'images' } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      if (!validateImageType(type)) {
        return res.status(400).json({ error: 'Invalid image type' });
      }

      const dirPath = path.join(UPLOADS_DIR, type);
      
      if (!safeFileExists(dirPath)) {
        return res.json({
          images: [],
          pagination: {
            page,
            limit,
            total: 0,
            pages: 0
          }
        });
      }

      const allFiles = fs.readdirSync(dirPath);
      const imageFiles = allFiles.filter(file => 
        validateImageExtension(file) && 
        safeFileExists(path.join(dirPath, file))
      );

      const total = imageFiles.length;
      const pages = Math.ceil(total / limit);
      const startIndex = (page - 1) * limit;
      const endIndex = Math.min(startIndex + limit, total);

      const images = await Promise.all(
        imageFiles.slice(startIndex, endIndex).map(async file => {
          const filePath = path.join(dirPath, file);
          const stats = safeGetFileStats(filePath);
          const metadata = await sharp(filePath).metadata().catch(() => null);

          return {
            filename: file,
            type,
            size: stats?.size || 0,
            dimensions: metadata ? {
              width: metadata.width,
              height: metadata.height
            } : null,
            created: stats?.birthtime,
            modified: stats?.mtime
          };
        })
      );

      res.json({
        images: images.filter(Boolean),
        pagination: {
          page,
          limit,
          total,
          pages
        }
      });

    } catch (error) {
      console.error('Error in listImages middleware:', error);
      next(error);
    }
  })();
};

// Export utility functions if needed elsewhere
export const imageUtils = {
  validateImageExtension,
  validateImageType,
  sanitizeFilename
};