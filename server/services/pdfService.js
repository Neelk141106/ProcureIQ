import fs from 'node:fs/promises';

const PDF_MAGIC_HEADER = '%PDF-';
const MIN_EXTRACTABLE_TEXT_LENGTH = 30;
const MAX_PDF_PAGES = 100;
const MAX_TEXT_CHARS_FOR_AI = 120000;

function createPdfError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

async function loadPdfParse() {
  try {
    // Import the internal parser directly to avoid pdf-parse@1.1.1's index.js
    // self-test code reading ./test/data/05-versions-space.pdf in some runtimes.
    const module = await import('pdf-parse/lib/pdf-parse.js');
    return module.default || module;
  } catch {
    throw createPdfError(
      'PDF parser dependency "pdf-parse" is not installed. Run "npm install" inside server/.',
      503,
      'PDF_PARSER_NOT_INSTALLED'
    );
  }
}

function hasPdfMagicHeader(buffer) {
  if (!buffer || buffer.length < PDF_MAGIC_HEADER.length) {
    return false;
  }
  return buffer.subarray(0, PDF_MAGIC_HEADER.length).toString('ascii') === PDF_MAGIC_HEADER;
}

/**
 * Extracts text from a PDF file on disk while preserving 1-indexed page markers.
 * Detects empty, corrupted, non-PDF, oversized, and likely scanned PDFs.
 */
export async function extractTextFromPdf(filePath) {
  if (!filePath) {
    throw createPdfError('No PDF file path was provided for extraction.', 400, 'MISSING_FILE');
  }

  let buffer;
  try {
    buffer = await fs.readFile(filePath);
  } catch {
    throw createPdfError('Unable to read the uploaded PDF file.', 500, 'FILE_READ_ERROR');
  }

  if (!buffer || buffer.length === 0) {
    throw createPdfError('The uploaded PDF file is empty.', 400, 'EMPTY_PDF');
  }

  if (!hasPdfMagicHeader(buffer)) {
    throw createPdfError(
      'The uploaded file is not a valid PDF document (invalid PDF header).',
      400,
      'INVALID_PDF'
    );
  }

  const pdfParse = await loadPdfParse();
  const pages = [];

  const renderPage = async (pageData) => {
    const textContent = await pageData.getTextContent({
      normalizeWhitespace: false,
      disableCombineTextItems: false,
    });

    let lastY = null;
    let pageText = '';
    for (const item of textContent.items) {
      const currentY = item.transform?.[5];
      if (lastY === currentY || lastY === null) {
        pageText += item.str;
      } else {
        pageText += `\n${item.str}`;
      }
      lastY = currentY;
    }

    const cleanedPageText = pageText.trim();
    const pageNumber =
      typeof pageData.pageNumber === 'number'
        ? pageData.pageNumber
        : typeof pageData.pageIndex === 'number'
          ? pageData.pageIndex + 1
          : pages.length + 1;

    pages.push({
      pageNumber,
      text: cleanedPageText,
    });

    return `[[PAGE ${pageNumber}]]\n${cleanedPageText}`;
  };

  let parsed;
  try {
    parsed = await pdfParse(buffer, {
      pagerender: renderPage,
      max: MAX_PDF_PAGES,
    });
  } catch (error) {
    const lowerMsg = (error.message || '').toLowerCase();
    if (lowerMsg.includes('password') || lowerMsg.includes('encrypted')) {
      throw createPdfError(
        'The uploaded PDF is password-protected or encrypted and cannot be extracted.',
        422,
        'ENCRYPTED_PDF'
      );
    }

    throw createPdfError(
      'Unable to parse the uploaded PDF. The file may be corrupted or unsupported.',
      400,
      'CORRUPTED_PDF'
    );
  }

  const totalPages = typeof parsed.numpages === 'number' ? parsed.numpages : pages.length;
  const pageLimitExceeded = totalPages > MAX_PDF_PAGES;

  const combinedText = pages
    .filter((p) => p.text.length > 0)
    .map((p) => `[[PAGE ${p.pageNumber}]]\n${p.text}`)
    .join('\n\n')
    .trim();

  const rawTextLength = combinedText.replace(/\[\[PAGE \d+\]\]/g, '').trim().length;

  if (rawTextLength < MIN_EXTRACTABLE_TEXT_LENGTH) {
    throw createPdfError(
      'No extractable text was found in this PDF. It appears to be a scanned or image-only document, which requires OCR (not supported in this MVP).',
      422,
      'SCANNED_PDF_OCR_REQUIRED'
    );
  }

  const textTruncated = pageLimitExceeded || combinedText.length > MAX_TEXT_CHARS_FOR_AI;
  const textForAi =
    combinedText.length > MAX_TEXT_CHARS_FOR_AI
      ? combinedText.slice(0, MAX_TEXT_CHARS_FOR_AI)
      : combinedText;

  return {
    text: textForAi,
    pages: pages.filter((p) => p.text.length > 0),
    pageCount: totalPages,
    pagesExtracted: pages.length,
    characterCount: rawTextLength,
    textTruncated,
    maxPagesLimit: MAX_PDF_PAGES,
  };
}
