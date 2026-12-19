import mongoose from 'mongoose';
import { cleanupTempFile } from '../middleware/uploadMiddleware.js';
import Contract from '../models/Contract.js';
import { extractContractWithGemini } from '../services/geminiService.js';
import { extractTextFromPdf } from '../services/pdfService.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

function parsePositiveInt(rawValue) {
  if (typeof rawValue !== 'string' || !/^\d+$/.test(rawValue.trim())) {
    return null;
  }
  const num = Number.parseInt(rawValue.trim(), 10);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

function getFieldValue(extraction, key) {
  const field = extraction?.[key];
  if (field && typeof field === 'object' && 'value' in field) {
    return field.value ?? null;
  }
  return null;
}

function ensureDatabaseReady(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      status: 'error',
      code: 'DB_NOT_CONNECTED',
      message: 'Database is not connected. Verify MongoDB configuration and retry.',
    });
    return false;
  }
  return true;
}

export async function analyzeContract(req, res, next) {
  const uploadedFile = req.file;

  if (!uploadedFile) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'MISSING_FILE',
      message: 'No PDF file was uploaded. Send a PDF using form-data field name "file".',
    });
    return;
  }

  try {
    const pdfResult = await extractTextFromPdf(uploadedFile.path);
    const { model, extraction } = await extractContractWithGemini(pdfResult.text, {
      pageCount: pdfResult.pageCount,
      originalName: uploadedFile.originalname,
    });
    const analyzedAt = new Date();

    const compactPages = Array.isArray(pdfResult.pages)
      ? (() => {
          const kept = [];
          let used = 0;
          const maxStoredChars = 120000;
          for (const page of pdfResult.pages) {
            if (used >= maxStoredChars) break;
            const remaining = maxStoredChars - used;
            const snippet = page.text.slice(0, remaining);
            kept.push({ pageNumber: page.pageNumber, text: snippet });
            used += snippet.length;
          }
          return kept;
        })()
      : undefined;

    const contract = new Contract({
      originalName: uploadedFile.originalname,
      mimeType: uploadedFile.mimetype,
      sizeBytes: uploadedFile.size,
      pageCount: pdfResult.pageCount,
      pagesExtracted: pdfResult.pagesExtracted,
      characterCount: pdfResult.characterCount,
      textTruncated: pdfResult.textTruncated,
      extraction,
      sourcePages: compactPages,
      aiProvider: 'Google Gemini',
      aiModel: model,
      analyzedAt,
    });

    let savedContract;
    try {
      savedContract = await contract.save();
    } catch (dbError) {
      console.error('[DB] Failed to save analyzed contract:', {
        name: dbError?.name,
        message: dbError?.message,
        code: dbError?.code,
      });
      const saveError = new Error('Contract was analyzed, but failed to save results to MongoDB.');
      saveError.statusCode = 500;
      saveError.code = 'DB_SAVE_ERROR';
      throw saveError;
    }

    res.status(200).json({
      success: true,
      message: 'Contract analyzed successfully.',
      contractId: savedContract._id,
      document: {
        originalName: uploadedFile.originalname,
        mimeType: uploadedFile.mimetype,
        sizeBytes: uploadedFile.size,
        pageCount: pdfResult.pageCount,
        pagesExtracted: pdfResult.pagesExtracted,
        characterCount: pdfResult.characterCount,
        textTruncated: pdfResult.textTruncated,
        maxPagesLimit: pdfResult.maxPagesLimit,
      },
      ai: {
        provider: 'Google Gemini',
        model,
        analyzedAt: analyzedAt.toISOString(),
      },
      extraction,
    });
  } catch (error) {
    next(error);
  } finally {
    await cleanupTempFile(uploadedFile.path);
  }
}

export async function listContracts(req, res, next) {
  const page =
    req.query.page === undefined ? DEFAULT_PAGE : parsePositiveInt(req.query.page);
  const limit =
    req.query.limit === undefined ? DEFAULT_LIMIT : parsePositiveInt(req.query.limit);

  if (page === null) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_PAGINATION',
      message: 'Query parameter "page" must be a positive integer.',
    });
    return;
  }

  if (limit === null || limit > MAX_LIMIT) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_PAGINATION',
      message: `Query parameter "limit" must be an integer between 1 and ${MAX_LIMIT}.`,
    });
    return;
  }

  if (!ensureDatabaseReady(res)) {
    return;
  }

  try {
    const skip = (page - 1) * limit;
    const [total, docs] = await Promise.all([
      Contract.countDocuments(),
      Contract.find()
        .sort({ analyzedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const contracts = docs.map((doc) => ({
      contractId: doc._id,
      originalName: doc.originalName,
      pageCount: doc.pageCount ?? null,
      aiModel: doc.aiModel ?? null,
      analyzedAt: doc.analyzedAt ?? doc.createdAt ?? null,
      summary: {
        documentType: doc.extraction?.documentType ?? null,
        vendorName: getFieldValue(doc.extraction, 'vendorName'),
        contractTitle: getFieldValue(doc.extraction, 'contractTitle'),
        totalContractValue: getFieldValue(doc.extraction, 'totalContractValue'),
        currency: getFieldValue(doc.extraction, 'currency'),
        deliveryTimeline: getFieldValue(doc.extraction, 'deliveryTimeline'),
        warrantyPeriod: getFieldValue(doc.extraction, 'warrantyPeriod'),
        riskCount: Array.isArray(doc.extraction?.importantRisks)
          ? doc.extraction.importantRisks.length
          : 0,
        hasRiskAnalysis: Boolean(doc.riskAnalysis),
        riskLevel: doc.riskAnalysis?.summary?.overallRiskLevel ?? null,
        hasTcoAnalysis: Boolean(doc.tcoAnalysis),
        tcoStatus: doc.tcoAnalysis?.status ?? null,
      },
    }));

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Contracts retrieved successfully.',
      contracts,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: page > 1 && totalPages > 0,
      },
    });
  } catch (dbError) {
    console.error('[DB] Failed to retrieve contracts:', {
      name: dbError?.name,
      message: dbError?.message,
      code: dbError?.code,
    });
    const error = new Error('Failed to retrieve contracts from MongoDB.');
    error.statusCode = 500;
    error.code = 'DB_QUERY_ERROR';
    next(error);
  }
}

export async function getContractById(req, res, next) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_ID',
      message: 'Invalid contract ID format. Expected a valid MongoDB ObjectId.',
    });
    return;
  }

  if (!ensureDatabaseReady(res)) {
    return;
  }

  try {
    const doc = await Contract.findById(id).lean();

    if (!doc) {
      res.status(404).json({
        success: false,
        status: 'error',
        code: 'CONTRACT_NOT_FOUND',
        message: 'Contract not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Contract retrieved successfully.',
      contractId: doc._id,
      document: {
        originalName: doc.originalName,
        mimeType: doc.mimeType ?? null,
        sizeBytes: doc.sizeBytes ?? null,
        pageCount: doc.pageCount ?? null,
        pagesExtracted: doc.pagesExtracted ?? null,
        characterCount: doc.characterCount ?? null,
        textTruncated: Boolean(doc.textTruncated),
      },
      ai: {
        provider: doc.aiProvider || 'Google Gemini',
        model: doc.aiModel ?? null,
        analyzedAt: doc.analyzedAt ?? null,
      },
      extraction: doc.extraction ?? null,
      createdAt: doc.createdAt ?? null,
      updatedAt: doc.updatedAt ?? null,
    });
  } catch (dbError) {
    console.error('[DB] Failed to retrieve contract by ID:', {
      name: dbError?.name,
      message: dbError?.message,
      code: dbError?.code,
    });
    const error = new Error('Failed to retrieve contract from MongoDB.');
    error.statusCode = 500;
    error.code = 'DB_QUERY_ERROR';
    next(error);
  }
}
