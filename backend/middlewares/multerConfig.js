const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * ENHANCED MULTER CONFIGURATION
 * 
 * Features:
 * - Profile picture upload (local storage)
 * - Course thumbnail upload (local storage)
 * - Video upload (local storage) - removed YouTube dependency
 * - File type validation
 * - File size limits
 * - Auto-create directories
 */

// Ensure storage directories exist
const ensureDirectoryExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Created directory: ${dirPath}`);
  }
};

// Initialize storage directories
const STORAGE_PATHS = {
  profile: './storage/profile',
  thumbnail: './storage/thumbnail',
  video: './storage/videos',
  temp: './storage/temp'
};

// Create all directories on startup
Object.values(STORAGE_PATHS).forEach(ensureDirectoryExists);

// ============================================================================
// PROFILE PICTURE STORAGE
// ============================================================================

const profileStorage = multer.diskStorage({
  destination: function(req, file, cb) {
    ensureDirectoryExists(STORAGE_PATHS.profile);
    cb(null, STORAGE_PATHS.profile);
  },
  filename: function(req, file, cb) {
    // Clean filename: remove spaces and special characters
    const cleanFileName = file.originalname
      .replace(/\s+/g, '-')
      .replace(/[^\w.-]/g, '');
    
    // Add timestamp for uniqueness
    const uniqueName = `${Date.now()}-${req.user?.id || 'unknown'}-${cleanFileName}`;
    cb(null, uniqueName);
  }
});

const uploadProfilePicture = multer({
  storage: profileStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function(req, file, cb) {
    // Accept images only
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed for profile pictures!'), false);
    }
  }
}).single('profilePicture');

// ============================================================================
// COURSE THUMBNAIL STORAGE
// ============================================================================

const thumbnailStorage = multer.diskStorage({
  destination: function(req, file, cb) {
    ensureDirectoryExists(STORAGE_PATHS.thumbnail);
    cb(null, STORAGE_PATHS.thumbnail);
  },
  filename: function(req, file, cb) {
    const cleanFileName = file.originalname
      .replace(/\s+/g, '-')
      .replace(/[^\w.-]/g, '');
    
    const uniqueName = `${Date.now()}-${cleanFileName}`;
    cb(null, uniqueName);
  }
});

const uploadThumbnail = multer({
  storage: thumbnailStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function(req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for thumbnails!'), false);
    }
  }
}).single('thumbnail');

// ============================================================================
// VIDEO UPLOAD STORAGE (NEW - Replaces YouTube)
// ============================================================================

const videoStorage = multer.diskStorage({
  destination: function(req, file, cb) {
    ensureDirectoryExists(STORAGE_PATHS.video);
    cb(null, STORAGE_PATHS.video);
  },
  filename: function(req, file, cb) {
    // Create organized filename: lessonId-timestamp-originalname
    const cleanFileName = file.originalname
      .replace(/\s+/g, '-')
      .replace(/[^\w.-]/g, '');
    
    const lessonId = req.body.lessonId || req.params.lessonId || 'temp';
    const uniqueName = `lesson-${lessonId}-${Date.now()}-${cleanFileName}`;
    
    cb(null, uniqueName);
  }
});

const uploadVideo = multer({
  storage: videoStorage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit (adjust based on your needs)
  },
  fileFilter: function(req, file, cb) {
    // Accept video files only
    const allowedTypes = /mp4|avi|mov|wmv|flv|mkv|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype.startsWith('video/');
    
    if (extname && mimetype) {
      console.log(`✅ Video upload accepted: ${file.originalname} (${(file.size / (1024 * 1024)).toFixed(2)}MB)`);
      return cb(null, true);
    } else {
      cb(new Error('Only video files (MP4, AVI, MOV, WMV, FLV, MKV, WebM) are allowed!'), false);
    }
  }
}).single('video');

// ============================================================================
// MULTIPLE FILES UPLOAD (For bulk operations)
// ============================================================================

const uploadMultipleFiles = multer({
  storage: multer.diskStorage({
    destination: function(req, file, cb) {
      let destPath = STORAGE_PATHS.temp;
      
      if (file.mimetype.startsWith('image/')) {
        destPath = STORAGE_PATHS.thumbnail;
      } else if (file.mimetype.startsWith('video/')) {
        destPath = STORAGE_PATHS.video;
      }
      
      ensureDirectoryExists(destPath);
      cb(null, destPath);
    },
    filename: function(req, file, cb) {
      const cleanFileName = file.originalname
        .replace(/\s+/g, '-')
        .replace(/[^\w.-]/g, '');
      const uniqueName = `${Date.now()}-${cleanFileName}`;
      cb(null, uniqueName);
    }
  }),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB
  }
}).array('files', 10); // Max 10 files at once

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Delete file from storage
 */
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️ Deleted file: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ Error deleting file ${filePath}:`, error.message);
    return false;
  }
};

/**
 * Get file size in human-readable format
 */
const getFileSize = (filePath) => {
  try {
    const stats = fs.statSync(filePath);
    const sizeInBytes = stats.size;
    const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
    return { bytes: sizeInBytes, mb: sizeInMB };
  } catch (error) {
    console.error(`❌ Error getting file size:`, error.message);
    return null;
  }
};

/**
 * Clean old temporary files (run periodically)
 */
const cleanTempFiles = (maxAgeHours = 24) => {
  try {
    const tempDir = STORAGE_PATHS.temp;
    if (!fs.existsSync(tempDir)) return;
    
    const files = fs.readdirSync(tempDir);
    const now = Date.now();
    const maxAge = maxAgeHours * 60 * 60 * 1000;
    
    let deletedCount = 0;
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);
      const fileAge = now - stats.mtimeMs;
      
      if (fileAge > maxAge) {
        deleteFile(filePath);
        deletedCount++;
      }
    });
    
    console.log(`🧹 Cleaned ${deletedCount} temporary files older than ${maxAgeHours} hours`);
  } catch (error) {
    console.error('❌ Error cleaning temp files:', error.message);
  }
};

// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    // Multer-specific errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large',
        message: 'File size exceeds the maximum allowed limit',
        maxSize: '500MB for videos, 5MB for images'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Too many files',
        message: 'Maximum 10 files allowed at once'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected field',
        message: 'File field name does not match expected field'
      });
    }
  }
  
  // File type validation errors
  if (error.message && error.message.includes('Only')) {
    return res.status(400).json({
      success: false,
      error: 'Invalid file type',
      message: error.message
    });
  }
  
  // Pass to next error handler
  next(error);
};

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  // Upload middlewares
  uploadProfilePicture,
  uploadThumbnail,
  uploadVideo,
  uploadMultipleFiles,
  
  // Helper functions
  deleteFile,
  getFileSize,
  cleanTempFiles,
  ensureDirectoryExists,
  handleMulterError,
  
  // Storage paths
  STORAGE_PATHS
};
