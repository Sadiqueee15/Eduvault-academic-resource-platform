const path = require('path');
const multer = require('multer');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

const ALLOWED_FILE_RULES = {
  '.pdf': {
    resourceType: 'PDF',
    mimes: ['application/pdf'],
    magic: (buf) => buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === '%PDF',
  },
  '.ppt': {
    resourceType: 'PPT',
    mimes: ['application/vnd.ms-powerpoint', 'application/octet-stream'],
    magic: (buf) =>
      buf.length >= 4 && buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0,
  },
  '.pptx': {
    resourceType: 'PPTX',
    mimes: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/octet-stream',
      'application/zip',
    ],
    magic: (buf) => buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b,
  },
  '.doc': {
    resourceType: 'DOC',
    mimes: ['application/msword', 'application/octet-stream'],
    magic: (buf) =>
      buf.length >= 4 && buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0,
  },
  '.docx': {
    resourceType: 'DOCX',
    mimes: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream',
      'application/zip',
    ],
    magic: (buf) => buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b,
  },
};

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const rule = ALLOWED_FILE_RULES[ext];

  if (!rule) {
    return cb(
      new ApiError(400, 'Unsupported file extension. Allowed types: PDF, PPT, PPTX, DOC, DOCX.')
    );
  }

  if (!rule.mimes.includes(file.mimetype)) {
    return cb(
      new ApiError(400, `Invalid MIME type (${file.mimetype}) for ${ext.toUpperCase()} file.`)
    );
  }

  cb(null, true);
};

const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
    files: 1,
  },
});

const validateFileMagicBytes = (file) => {
  if (!file) {
    throw new ApiError(400, 'Please attach a valid academic resource file.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  const rule = ALLOWED_FILE_RULES[ext];
  if (!rule) {
    throw new ApiError(400, 'Unsupported file type. Allowed: PDF, PPT, PPTX, DOC, DOCX.');
  }

  if (!file.buffer || file.buffer.length === 0) {
    throw new ApiError(400, 'Uploaded file is empty.');
  }

  if (!rule.magic(file.buffer)) {
    throw new ApiError(
      400,
      `File content does not match the ${ext.toUpperCase()} file format signature.`
    );
  }

  return rule.resourceType;
};

module.exports = { uploadMiddleware, validateFileMagicBytes, ALLOWED_FILE_RULES };
