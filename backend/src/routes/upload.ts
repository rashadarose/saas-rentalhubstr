import express from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Upload single file
router.post('/image', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Mock S3 upload - in real implementation, upload to AWS S3
    const mockUrl = `https://property-rental-assets.s3.amazonaws.com/uploads/${Date.now()}-${req.file.originalname}`;

    res.json({
      success: true,
      data: {
        url: mockUrl,
        key: `uploads/${Date.now()}-${req.file.originalname}`
      },
      message: 'File uploaded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Upload failed'
    });
  }
});

// Upload multiple files
router.post('/images', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No files uploaded'
      });
    }

    // Mock multiple file uploads
    const uploadedFiles = req.files.map((file, index) => ({
      url: `https://property-rental-assets.s3.amazonaws.com/uploads/${Date.now()}-${index}-${file.originalname}`,
      key: `uploads/${Date.now()}-${index}-${file.originalname}`
    }));

    res.json({
      success: true,
      data: uploadedFiles,
      message: 'Files uploaded successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Upload failed'
    });
  }
});

export default router;
