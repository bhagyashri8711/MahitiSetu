const multer = require('multer');
const { evidenceStorage, documentStorage } = require('../config/cloudinary');

// Safe file filter checking for valid images, PDFs, and common documents
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/jpg',
    'application/pdf',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type: ${file.mimetype}. Only JPEG, PNG, WEBP and PDF files are allowed.`
      ),
      false
    );
  }
};

// Check if Cloudinary credentials are provided
const hasCloudinaryConfig =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

// Use Cloudinary storage if available, fallback to memory storage for testing/mocking
const storageForEvidence = hasCloudinaryConfig
  ? evidenceStorage
  : multer.memoryStorage();

const storageForDocs = hasCloudinaryConfig
  ? documentStorage
  : multer.memoryStorage();

const uploadEvidence = multer({
  storage: storageForEvidence,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per file
    files: 5, // Maximum 5 files per complaint/update
  },
});

const uploadDocuments = multer({
  storage: storageForDocs,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per document
    files: 5,
  },
});

module.exports = {
  uploadEvidence,
  uploadDocuments,
};

