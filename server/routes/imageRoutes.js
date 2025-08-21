// import express from 'express';
// import authMiddleware from '../middleware/authMiddleware.js';
// import { fetchImage, fetchThumbnail, getImageInfo, listImages } from '../middleware/fetchImage.js';
// import { deleteFile, getFileURL, handleUploadError, uploadMultiple, uploadSingle } from '../middleware/fileUpload.js';

// const router = express.Router();

// // Upload single image
// router.post('/upload', authMiddleware.authenticate, uploadSingle, handleUploadError, (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No file uploaded'
//       });
//     }

//     const fileInfo = {
//       filename: req.file.filename,
//       originalName: req.file.originalname,
//       mimetype: req.file.mimetype,
//       size: req.file.size,
//       url: getFileURL(req.file.filename, req.file.destination.includes('avatars') ? 'avatars' : 'events'),
//       path: req.file.path
//     };

//     res.status(201).json({
//       success: true,
//       message: 'File uploaded successfully',
//       data: fileInfo
//     });
//   } catch (error) {
//     console.error('Error in upload route:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error uploading file'
//     });
//   }
// });

// // Upload multiple images
// router.post('/upload-multiple', authMiddleware.authenticate, uploadMultiple, handleUploadError, (req, res) => {
//   try {
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'No files uploaded'
//       });
//     }

//     const filesInfo = req.files.map(file => ({
//       filename: file.filename,
//       originalName: file.originalname,
//       mimetype: file.mimetype,
//       size: file.size,
//       url: getFileURL(file.filename, file.destination.includes('avatars') ? 'avatars' : 'events'),
//       path: file.path
//     }));

//     res.status(201).json({
//       success: true,
//       message: `${req.files.length} files uploaded successfully`,
//       data: filesInfo
//     });
//   } catch (error) {
//     console.error('Error in upload-multiple route:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error uploading files'
//     });
//   }
// });

// // Upload avatar (specific for user avatars)
// router.post('/upload-avatar', authMiddleware.authenticate, uploadSingle, handleUploadError, (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No file uploaded'
//       });
//     }

//     // Check if it's actually an avatar upload
//     if (!req.file.path.includes('avatars')) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid upload type for avatar'
//       });
//     }

//     const fileInfo = {
//       filename: req.file.filename,
//       originalName: req.file.originalname,
//       mimetype: req.file.mimetype,
//       size: req.file.size,
//       url: getFileURL(req.file.filename, 'avatars'),
//       path: req.file.path
//     };

//     res.status(201).json({
//       success: true,
//       message: 'Avatar uploaded successfully',
//       data: fileInfo
//     });
//   } catch (error) {
//     console.error('Error in upload-avatar route:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error uploading avatar'
//     });
//   }
// });

// // Upload event image (specific for event images)
// router.post('/upload-event', authMiddleware.authenticate, uploadSingle, handleUploadError, (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No file uploaded'
//       });
//     }

//     // Check if it's actually an event upload
//     if (!req.file.path.includes('events')) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid upload type for event'
//       });
//     }

//     const fileInfo = {
//       filename: req.file.filename,
//       originalName: req.file.originalname,
//       mimetype: req.file.mimetype,
//       size: req.file.size,
//       url: getFileURL(req.file.filename, 'events'),
//       path: req.file.path
//     };

//     res.status(201).json({
//       success: true,
//       message: 'Event image uploaded successfully',
//       data: fileInfo
//     });
//   } catch (error) {
//     console.error('Error in upload-event route:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error uploading event image'
//     });
//   }
// });

// // Serve images
// router.get('/:type/:filename', fetchImage);

// // Serve thumbnails
// router.get('/thumbnail/:type/:filename', fetchThumbnail);

// // Get image info
// router.get('/info/:type/:filename', authMiddleware.authenticate, getImageInfo);

// // List images in a directory
// router.get('/list/:type', authMiddleware.authenticate, listImages);

// // Delete image
// router.delete('/:type/:filename', authMiddleware.authenticate, (req, res) => {
//   try {
//     const { type, filename } = req.params;
    
//     const deleted = deleteFile(filename, type);
    
//     if (!deleted) {
//       return res.status(404).json({
//         success: false,
//         message: 'Image not found or could not be deleted'
//       });
//     }

//     res.json({
//       success: true,
//       message: 'Image deleted successfully'
//     });
//   } catch (error) {
//     console.error('Error deleting image:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Error deleting image'
//     });
//   }
// });

// export default router; 