import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '../uploads');
const DEFAULT_MAX_FILE_SIZE_MB = 15;
const parsedLimit = Number(process.env.MAX_UPLOAD_SIZE_MB);
export const MAX_FILE_SIZE_MB =
  Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : DEFAULT_MAX_FILE_SIZE_MB;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set(['application/pdf', 'application/x-pdf']);

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createHttpError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      ensureUploadsDir();
      cb(null, UPLOADS_DIR);
    } catch (error) {
      cb(createHttpError('Unable to prepare upload storage.', 500, 'UPLOAD_STORAGE_ERROR'));
    }
  },
  filename: (_req, _file, cb) => {
    const uniqueName = `${crypto.randomUUID()}.pdf`;
    cb(null, uniqueName);
  },
});

function pdfFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (ext !== '.pdf') {
    cb(createHttpError('Only .pdf files are accepted.', 400, 'INVALID_FILE_EXTENSION'));
    return;
  }

  if (!ALLOWED_MIME_TYPES.has(mime)) {
    cb(createHttpError('Invalid file type. Expected application/pdf.', 400, 'INVALID_MIME_TYPE'));
    return;
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

export function uploadSinglePdf(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(
          createHttpError(
            `PDF file exceeds the maximum allowed size of ${MAX_FILE_SIZE_MB} MB.`,
            413,
            'FILE_TOO_LARGE'
          )
        );
        return;
      }

      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        next(
          createHttpError(
            'Unexpected upload field. Send a single PDF using form-data field name "file".',
            400,
            'UNEXPECTED_FILE_FIELD'
          )
        );
        return;
      }

      next(createHttpError(err.message || 'File upload failed.', 400, 'UPLOAD_ERROR'));
      return;
    }

    next(err);
  });
}

export async function cleanupTempFile(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn('[Upload] Failed to remove temporary upload file.');
    }
  }
}
