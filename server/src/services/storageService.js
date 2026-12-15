const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

// In-memory store strictly for automated test runs
const testMemoryStore = new Map();

const uploadFile = async (file) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const baseName = path
    .basename(file.originalname || 'resource', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const publicId = `eduvault/resources/${baseName}_${uniqueSuffix}${ext}`;

  if (env.isTest && !isCloudinaryConfigured()) {
    testMemoryStore.set(publicId, {
      buffer: Buffer.from(file.buffer),
      mimeType: file.mimetype,
      originalFileName: file.originalname,
    });
    return {
      fileUrl: `test-storage://${publicId}`,
      publicId,
    };
  }

  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary file storage is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: 'raw',
        use_filename: false,
        unique_filename: false,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(502, `Cloud file upload failed: ${error.message}`));
        }
        return resolve({
          fileUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

const deleteFile = async (publicId) => {
  if (!publicId) return;

  if (env.isTest && !isCloudinaryConfigured()) {
    testMemoryStore.delete(publicId);
    return;
  }

  if (!isCloudinaryConfigured()) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
  } catch {
    // Log silently; DB deletion should not fail if remote file was already removed
  }
};

const fetchFileBuffer = async (resource) => {
  if (env.isTest && resource.fileUrl && resource.fileUrl.startsWith('test-storage://')) {
    const entry = testMemoryStore.get(resource.publicId);
    if (!entry) {
      throw new ApiError(404, 'Stored file not found in test storage.');
    }
    return entry.buffer;
  }

  if (!resource.fileUrl) {
    throw new ApiError(404, 'File URL is missing for this resource.');
  }

  const response = await fetch(resource.fileUrl);
  if (!response.ok) {
    throw new ApiError(502, 'Unable to retrieve file from cloud storage.');
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

module.exports = { uploadFile, deleteFile, fetchFileBuffer, testMemoryStore };
