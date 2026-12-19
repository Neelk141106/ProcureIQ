import mongoose from 'mongoose';
import Contract from '../models/Contract.js';
import { askProcurementAssistant } from '../services/assistantService.js';
import { validateComparisonWeights } from '../services/comparisonService.js';
import { buildDashboardIntelligence } from '../services/dashboardService.js';
import { buildVendorRecommendations } from '../services/recommendationService.js';
import { analyzeContractRisks } from '../services/riskService.js';
import { analyzeContractTco, calculateTcoFromItems, compareMultiVendorTco } from '../services/tcoService.js';
import { MAX_CONTRACTS, validateQualityRatings } from './vendorController.js';

function ensureDbReady(res) {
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

function validateContractId(id, res) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_ID',
      message: 'Invalid contract ID format. Expected a valid MongoDB ObjectId.',
    });
    return false;
  }
  return true;
}

function parseOwnershipYears(raw) {
  if (raw === undefined || raw === null || raw === '') return 1;
  const num = Number(raw);
  return num === 1 || num === 3 || num === 5 ? num : null;
}

// ============================================================
// MODULE 1: RISK DETECTION
// ============================================================

export async function runContractRiskAnalysis(req, res, next) {
  const { id } = req.params;
  if (!validateContractId(id, res) || !ensureDbReady(res)) return;

  try {
    const doc = await Contract.findById(id).select('+sourcePages');
    if (!doc) {
      res.status(404).json({
        success: false,
        status: 'error',
        code: 'CONTRACT_NOT_FOUND',
        message: 'Contract not found.',
      });
      return;
    }

    const force = req.body?.force === true;
    if (doc.riskAnalysis && !force) {
      res.status(200).json({
        success: true,
        cached: true,
        message: 'Returning existing risk analysis. Pass { "force": true } to re-run.',
        contractId: doc._id,
        originalName: doc.originalName,
        riskAnalysis: doc.riskAnalysis,
      });
      return;
    }

    const riskAnalysis = await analyzeContractRisks(doc);
    doc.riskAnalysis = riskAnalysis;
    doc.markModified('riskAnalysis');
    await doc.save();

    res.status(200).json({
      success: true,
      cached: false,
      message: 'Contract risk analysis completed and saved.',
      contractId: doc._id,
      originalName: doc.originalName,
      riskAnalysis,
    });
  } catch (error) {
    next(error);
  }
}

export async function getContractRisks(req, res, next) {
  const { id } = req.params;
  if (!validateContractId(id, res) || !ensureDbReady(res)) return;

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
      contractId: doc._id,
      originalName: doc.originalName,
      riskAnalysis: doc.riskAnalysis ?? null,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// MODULE 2: TCO INTELLIGENCE
// ============================================================

export async function runContractTcoAnalysis(req, res, next) {
  const { id } = req.params;
  if (!validateContractId(id, res) || !ensureDbReady(res)) return;

  const ownershipYears = parseOwnershipYears(req.body?.ownershipYears);
  if (ownershipYears === null) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_OWNERSHIP_YEARS',
      message: 'ownershipYears must be 1, 3, or 5.',
    });
    return;
  }

  try {
    const doc = await Contract.findById(id).select('+sourcePages');
    if (!doc) {
      res.status(404).json({
        success: false,
        status: 'error',
        code: 'CONTRACT_NOT_FOUND',
        message: 'Contract not found.',
      });
      return;
    }

    const force = req.body?.force === true;
    if (doc.tcoAnalysis?.costItems && !force) {
      const updated = doc.tcoAnalysis.projections?.[ownershipYears]
        ? {
            ...doc.tcoAnalysis,
            ...doc.tcoAnalysis.projections[ownershipYears],
          }
        : {
            ...doc.tcoAnalysis,
            ...calculateTcoFromItems(doc.tcoAnalysis.costItems, { ownershipYears }),
          };

      res.status(200).json({
        success: true,
        cached: true,
        message: 'Returning existing TCO analysis for requested ownership period.',
        contractId: doc._id,
        originalName: doc.originalName,
        tcoAnalysis: updated,
      });
      return;
    }

    const tcoAnalysis = await analyzeContractTco(doc, { ownershipYears });
    doc.tcoAnalysis = tcoAnalysis;
    doc.markModified('tcoAnalysis');
    await doc.save();

    res.status(200).json({
      success: true,
      cached: false,
      message: 'Contract TCO analysis completed and saved.',
      contractId: doc._id,
      originalName: doc.originalName,
      tcoAnalysis,
    });
  } catch (error) {
    next(error);
  }
}

export async function getContractTco(req, res, next) {
  const { id } = req.params;
  if (!validateContractId(id, res)) return;

  const ownershipYears = parseOwnershipYears(req.query?.years);
  if (ownershipYears === null) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_OWNERSHIP_YEARS',
      message: 'Query parameter "years" must be 1, 3, or 5.',
    });
    return;
  }

  if (!ensureDbReady(res)) return;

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

    let tcoAnalysis = doc.tcoAnalysis ?? null;
    if (tcoAnalysis?.projections?.[ownershipYears]) {
      tcoAnalysis = {
        ...tcoAnalysis,
        ...tcoAnalysis.projections[ownershipYears],
      };
    }

    res.status(200).json({
      success: true,
      contractId: doc._id,
      originalName: doc.originalName,
      tcoAnalysis,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// MODULE 3: VENDOR RECOMMENDATIONS
// ============================================================

export async function postVendorRecommendations(req, res, next) {
  if (!ensureDbReady(res)) return;

  const { contractIds, weights, qualityRatings } = req.body || {};

  if (contractIds !== undefined && !Array.isArray(contractIds)) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_IDS',
      message: '"contractIds" must be an array of MongoDB ObjectIds.',
    });
    return;
  }

  const weightCheck = validateComparisonWeights(weights);
  if (!weightCheck.valid) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_WEIGHTS',
      message: weightCheck.message,
    });
    return;
  }

  try {
    let docs;
    if (Array.isArray(contractIds) && contractIds.length > 0) {
      const cleaned = contractIds.map((id) => (typeof id === 'string' ? id.trim() : ''));
      if (cleaned.length > MAX_CONTRACTS) {
        res.status(400).json({
          success: false,
          status: 'error',
          code: 'TOO_MANY_CONTRACTS',
          message: `A maximum of ${MAX_CONTRACTS} contracts can be evaluated at once.`,
        });
        return;
      }
      const invalidIds = cleaned.filter((id) => !mongoose.Types.ObjectId.isValid(id));
      if (invalidIds.length > 0) {
        res.status(400).json({
          success: false,
          status: 'error',
          code: 'INVALID_CONTRACT_ID',
          message: `Invalid MongoDB ObjectId(s): ${invalidIds.join(', ')}.`,
        });
        return;
      }

      const uniqueIds = Array.from(new Set(cleaned));
      const ratingCheck = validateQualityRatings(qualityRatings, uniqueIds);
      if (!ratingCheck.valid) {
        res.status(400).json({
          success: false,
          status: 'error',
          code: 'INVALID_QUALITY_RATINGS',
          message: ratingCheck.message,
        });
        return;
      }

      const found = await Contract.find({ _id: { $in: uniqueIds } }).lean();
      const map = new Map(found.map((d) => [String(d._id), d]));
      const missing = uniqueIds.filter((id) => !map.has(id));
      if (missing.length > 0) {
        res.status(404).json({
          success: false,
          status: 'error',
          code: 'CONTRACTS_NOT_FOUND',
          message: `Contracts not found: ${missing.join(', ')}.`,
        });
        return;
      }
      docs = uniqueIds.map((id) => map.get(id));

      const result = buildVendorRecommendations(docs, {
        weights: weightCheck.weights,
        qualityRatings: ratingCheck.ratings,
      });

      res.status(200).json({
        success: true,
        ...result,
      });
      return;
    }

    docs = await Contract.find()
      .sort({ analyzedAt: -1, createdAt: -1 })
      .limit(MAX_CONTRACTS)
      .lean();

    const docIds = docs.map((d) => String(d._id));
    const ratingCheck = validateQualityRatings(qualityRatings, docIds);
    if (!ratingCheck.valid) {
      res.status(400).json({
        success: false,
        status: 'error',
        code: 'INVALID_QUALITY_RATINGS',
        message: ratingCheck.message,
      });
      return;
    }

    const result = buildVendorRecommendations(docs, {
      weights: weightCheck.weights,
      qualityRatings: ratingCheck.ratings,
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getVendorRecommendations(_req, res, next) {
  if (!ensureDbReady(res)) return;

  try {
    const docs = await Contract.find()
      .sort({ analyzedAt: -1, createdAt: -1 })
      .limit(MAX_CONTRACTS)
      .lean();

    const result = buildVendorRecommendations(docs);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getVendorTcoComparison(req, res, next) {
  if (!ensureDbReady(res)) return;

  const ownershipYears = parseOwnershipYears(req.query?.years);
  if (ownershipYears === null) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_OWNERSHIP_YEARS',
      message: 'Query parameter "years" must be 1, 3, or 5.',
    });
    return;
  }

  try {
    const docs = await Contract.find()
      .sort({ analyzedAt: -1, createdAt: -1 })
      .limit(MAX_CONTRACTS)
      .lean();

    const comparison = compareMultiVendorTco(docs, { ownershipYears });

    res.status(200).json({
      success: true,
      comparison,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// MODULE 4: AI PROCUREMENT ASSISTANT
// ============================================================

export async function postAssistantChat(req, res, next) {
  const { question, contractIds } = req.body || {};

  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'EMPTY_QUESTION',
      message: 'Please provide a non-empty "question".',
    });
    return;
  }

  if (!Array.isArray(contractIds) || contractIds.length === 0) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'NO_CONTRACTS_SELECTED',
      message: 'Provide at least one contract ID in "contractIds".',
    });
    return;
  }

  const cleaned = contractIds.map((id) => (typeof id === 'string' ? id.trim() : ''));
  if (cleaned.length > MAX_CONTRACTS) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'TOO_MANY_CONTRACTS',
      message: `A maximum of ${MAX_CONTRACTS} contracts can be queried at once.`,
    });
    return;
  }

  const invalidIds = cleaned.filter((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalidIds.length > 0) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_CONTRACT_ID',
      message: `Invalid MongoDB ObjectId(s): ${invalidIds.join(', ')}.`,
    });
    return;
  }

  if (!ensureDbReady(res)) return;

  try {
    const uniqueIds = Array.from(new Set(cleaned));
    const docs = await Contract.find({ _id: { $in: uniqueIds } })
      .select('+sourcePages')
      .lean();

    if (docs.length === 0) {
      res.status(404).json({
        success: false,
        status: 'error',
        code: 'CONTRACTS_NOT_FOUND',
        message: 'None of the selected contracts were found.',
      });
      return;
    }

    const answer = await askProcurementAssistant({
      question,
      contractDocs: docs,
    });

    res.status(200).json({
      success: true,
      answer,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================
// MODULE 5: UNIFIED INTELLIGENCE DASHBOARD
// ============================================================

export async function getDashboardIntelligence(_req, res, next) {
  if (!ensureDbReady(res)) return;

  try {
    const docs = await Contract.find()
      .sort({ analyzedAt: -1, createdAt: -1 })
      .lean();

    const intelligence = buildDashboardIntelligence(docs);

    res.status(200).json({
      success: true,
      intelligence,
    });
  } catch (error) {
    next(error);
  }
}
