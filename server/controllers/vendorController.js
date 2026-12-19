import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import {
  compareContractDocuments,
  validateComparisonWeights,
} from '../services/comparisonService.js';

const MIN_CONTRACTS = 2;
export const MAX_CONTRACTS = 20;

export function validateQualityRatings(rawRatings, contractIds) {
  if (rawRatings === undefined || rawRatings === null) {
    return { valid: true, ratings: {} };
  }

  if (typeof rawRatings !== 'object' || Array.isArray(rawRatings)) {
    return {
      valid: false,
      message: 'qualityRatings must be an object mapping contractId to a number (0-100).',
    };
  }

  const allowedSet = new Set(contractIds);
  const unexpectedIds = Object.keys(rawRatings).filter(
    (id) => !allowedSet.has(id)
  );
  if (unexpectedIds.length > 0) {
    return {
      valid: false,
      message: `qualityRatings contains contract ID(s) not included in contractIds: ${unexpectedIds.join(', ')}.`,
    };
  }

  const sanitized = {};

  for (const [id, value] of Object.entries(rawRatings)) {
    if (value === null || value === '') {
      continue;
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
      return {
        valid: false,
        message: `Quality rating for contract "${id}" must be a number between 0 and 100.`,
      };
    }
    sanitized[id] = num;
  }

  return { valid: true, ratings: sanitized };
}

export async function compareVendors(req, res, next) {
  const { contractIds, weights, qualityRatings } = req.body || {};

  if (!Array.isArray(contractIds)) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_IDS',
      message: '"contractIds" must be an array of MongoDB ObjectIds.',
    });
    return;
  }

  const cleanedIds = contractIds.map((id) =>
    typeof id === 'string' ? id.trim() : ''
  );

  if (cleanedIds.length < MIN_CONTRACTS) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INSUFFICIENT_CONTRACTS',
      message: `Select at least ${MIN_CONTRACTS} contracts to perform a vendor comparison.`,
    });
    return;
  }

  if (cleanedIds.length > MAX_CONTRACTS) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'TOO_MANY_CONTRACTS',
      message: `A maximum of ${MAX_CONTRACTS} contracts can be compared in one request.`,
    });
    return;
  }

  const invalidIds = cleanedIds.filter((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalidIds.length > 0) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_ID',
      message: `Invalid MongoDB ObjectId(s): ${invalidIds.join(', ')}.`,
    });
    return;
  }

  const uniqueIds = Array.from(new Set(cleanedIds));
  if (uniqueIds.length !== cleanedIds.length) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'DUPLICATE_CONTRACT_IDS',
      message: 'Duplicate contract IDs are not allowed in a comparison request.',
    });
    return;
  }

  const weightValidation = validateComparisonWeights(weights);
  if (!weightValidation.valid) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_WEIGHTS',
      message: weightValidation.message,
    });
    return;
  }

  const qualityValidation = validateQualityRatings(qualityRatings, uniqueIds);
  if (!qualityValidation.valid) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_QUALITY_RATINGS',
      message: qualityValidation.message,
    });
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      status: 'error',
      code: 'DB_NOT_CONNECTED',
      message: 'Database is not connected. Verify MongoDB configuration and retry.',
    });
    return;
  }

  try {
    const docs = await Contract.find({ _id: { $in: uniqueIds } }).lean();
    const foundIdSet = new Set(docs.map((doc) => String(doc._id)));
    const missingIds = uniqueIds.filter((id) => !foundIdSet.has(id));

    if (missingIds.length > 0) {
      res.status(404).json({
        success: false,
        status: 'error',
        code: 'CONTRACTS_NOT_FOUND',
        message: `One or more contracts were not found: ${missingIds.join(', ')}.`,
      });
      return;
    }

    // Preserve caller's selection order
    const docsById = new Map(docs.map((doc) => [String(doc._id), doc]));
    const orderedDocs = uniqueIds.map((id) => docsById.get(id));

    const comparison = compareContractDocuments(orderedDocs, {
      weights: weightValidation.weights,
      qualityRatings: qualityValidation.ratings,
    });

    res.status(200).json({
      success: true,
      message: 'Vendor comparison completed successfully.',
      comparison,
    });
  } catch (dbError) {
    console.error('[DB] Failed to compare contracts:', {
      name: dbError?.name,
      message: dbError?.message,
      code: dbError?.code,
    });
    const error = new Error('Failed to load contracts for comparison.');
    error.statusCode = 500;
    error.code = 'DB_QUERY_ERROR';
    next(error);
  }
}
