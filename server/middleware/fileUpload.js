import fs from 'fs';
import multer from 'multer';
import path from 'path';

// ✅ Create uploads directory if not exists
const uploadDir = path.join(process.cwd(), 'uploads/avatars');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ✅ Configure Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, uniqueName);
  }
});

// ✅ File filter for images only
const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });

// ✅ Export as reusable middleware
export const uploadSingle = (fieldName = 'profile_picture') => upload.single(fieldName);

// ✅ Helper to build URLs
export const getFileURL = (filename, folder) => {
  if (!filename || filename === '[object Object]') return null;
  return `http://localhost:5000/api/images/${folder}/${filename}`;
};

// ✅ Helper to delete old files
export const deleteFile = (filename, folder) => {
  const filePath = path.join(process.cwd(), 'uploads', folder, filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};
