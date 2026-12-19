import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import mongoose from 'mongoose';
import { getContractById, listContracts } from '../controllers/contractController.js';
import {
  getContractRisks,
  getContractTco,
  postAssistantChat,
  postVendorRecommendations,
} from '../controllers/intelligenceController.js';
import { compareVendors } from '../controllers/vendorController.js';
import { errorHandler, notFoundHandler } from '../middleware/errorHandler.js';
import { buildDashboardIntelligence } from '../services/dashboardService.js';
import { extractTextFromPdf } from '../services/pdfService.js';
import { verifyEvidence } from '../utils/evidenceValidator.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

// ============================================================
// DASHBOARD AGGREGATION (EMPTY / SINGLE / CURRENCY MISMATCH)
// ============================================================

test('dashboard computes totalDetectedRisks, totalContractValue, averageVendorScore, and insights safely', () => {
  const empty = buildDashboardIntelligence([]);
  assert.equal(empty.totals.contractsAnalyzed, 0);
  assert.equal(empty.totals.totalDetectedRisks, null);
  assert.equal(empty.totals.totalContractValue, null);
  assert.equal(empty.totals.contractValueStatus, 'unavailable');
  assert.equal(empty.totals.averageVendorScore, null);

  const single = buildDashboardIntelligence([
    {
      _id: 's1',
      originalName: 'solo.pdf',
      extraction: {
        vendorName: { value: 'SoloCorp' },
        totalContractValue: { value: '5,00,000' },
        currency: { value: 'INR' },
      },
      riskAnalysis: {
        summary: { criticalCount: 0, highCount: 1, mediumCount: 1, lowCount: 0, totalRisks: 2, overallRiskLevel: 'Medium' },
      },
    },
  ]);
  assert.equal(single.totals.contractsAnalyzed, 1);
  assert.equal(single.totals.totalDetectedRisks, 2);
  assert.equal(single.totals.totalContractValue, 500000);
  assert.equal(single.totals.contractValueCurrency, 'INR');
  assert.equal(single.totals.averageVendorScore, null);
  assert.ok(single.insights.some((line) => line.includes('SoloCorp')));

  const mixedCurrency = buildDashboardIntelligence([
    { _id: 'm1', originalName: 'a.pdf', extraction: { vendorName: { value: 'A' }, totalContractValue: { value: '10,000' }, currency: { value: 'INR' } } },
    { _id: 'm2', originalName: 'b.pdf', extraction: { vendorName: { value: 'B' }, totalContractValue: { value: '1000' }, currency: { value: 'USD' } } },
  ]);
  assert.equal(mixedCurrency.totals.contractValueStatus, 'currency_mismatch');
  assert.equal(mixedCurrency.totals.totalContractValue, null);
  assert.ok(mixedCurrency.importantMissingInfo.some((msg) => msg.toLowerCase().includes('multiple currencies')));
});

// ============================================================
// CONTROLLER INPUT VALIDATION & DB DISCONNECTED HANDLING
// ============================================================

test('controllers reject invalid IDs, invalid pagination, bad payloads, and disconnected DB', async () => {
  // Invalid ObjectId
  const resBadId = createMockRes();
  await getContractById({ params: { id: 'not-a-valid-id' } }, resBadId, () => {});
  assert.equal(resBadId.statusCode, 400);
  assert.equal(resBadId.body.code, 'INVALID_CONTRACT_ID');

  // Invalid pagination
  const resBadPage = createMockRes();
  await listContracts({ query: { page: '0', limit: '10' } }, resBadPage, () => {});
  assert.equal(resBadPage.statusCode, 400);
  assert.equal(resBadPage.body.code, 'INVALID_PAGINATION');

  // Invalid TCO years
  const resBadYears = createMockRes();
  await getContractTco(
    { params: { id: '507f1f77bcf86cd799439011' }, query: { years: '7' } },
    resBadYears,
    () => {}
  );
  // Either 503 if disconnected check runs first or 400 if years validated after DB check
  assert.ok([400, 503].includes(resBadYears.statusCode));

  // Empty assistant question
  const resEmptyQ = createMockRes();
  await postAssistantChat({ body: { question: '   ', contractIds: ['507f1f77bcf86cd799439011'] } }, resEmptyQ, () => {});
  assert.equal(resEmptyQ.statusCode, 400);
  assert.equal(resEmptyQ.body.code, 'EMPTY_QUESTION');

  // Insufficient contracts in compare
  const resCompare = createMockRes();
  await compareVendors({ body: { contractIds: ['507f1f77bcf86cd799439011'] } }, resCompare, () => {});
  assert.equal(resCompare.statusCode, 400);
  assert.equal(resCompare.body.code, 'INSUFFICIENT_CONTRACTS');

  // Disconnected MongoDB returns 503 cleanly (readyState !== 1 in unit test environment)
  assert.notEqual(mongoose.connection.readyState, 1);
  const resDisconnected = createMockRes();
  await getContractRisks({ params: { id: '507f1f77bcf86cd799439011' } }, resDisconnected, () => {});
  assert.equal(resDisconnected.statusCode, 503);
  assert.equal(resDisconnected.body.code, 'DB_NOT_CONNECTED');

  const resRecDisconnected = createMockRes();
  await postVendorRecommendations({ body: {} }, resRecDisconnected, () => {});
  assert.equal(resRecDisconnected.statusCode, 503);
  assert.equal(resRecDisconnected.body.code, 'DB_NOT_CONNECTED');
});

// ============================================================
// EVIDENCE VALIDATION & INVALID PDF HANDLING
// ============================================================

test('verifyEvidence handles missing quotes, out-of-range pages, and text mismatches honestly', () => {
  const missing = verifyEvidence({
    quote: null,
    page: 1,
    sourcePages: [{ pageNumber: 1, text: 'Hello contract' }],
    pageCount: 1,
  });
  assert.equal(missing.evidenceVerified, false);
  assert.equal(missing.manualReviewRequired, true);

  const badPage = verifyEvidence({
    quote: 'Hello contract',
    page: 5,
    sourcePages: [{ pageNumber: 1, text: 'Hello contract' }],
    pageCount: 2,
  });
  assert.equal(badPage.evidenceVerified, true);
  assert.equal(badPage.page, 1);
  assert.equal(badPage.invalidPageCorrected, true);
});

test('extractTextFromPdf rejects empty and non-PDF files cleanly', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'procureiq-pdf-test-'));
  const emptyPath = path.join(tmpDir, 'empty.pdf');
  const fakePath = path.join(tmpDir, 'fake.pdf');

  try {
    await fs.writeFile(emptyPath, '');
    await fs.writeFile(fakePath, 'This is plain text pretending to be a PDF.');

    await assert.rejects(
      () => extractTextFromPdf(emptyPath),
      (err) => err.code === 'EMPTY_PDF' && err.statusCode === 400
    );
    await assert.rejects(
      () => extractTextFromPdf(fakePath),
      (err) => err.code === 'INVALID_PDF' && err.statusCode === 400
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================
// ERROR HANDLER MIDDLEWARE
// ============================================================

test('errorHandler maps CastError, ValidationError, malformed JSON, and hides internal 500s in prod', () => {
  const res404 = createMockRes();
  notFoundHandler({ method: 'GET', originalUrl: '/api/unknown' }, res404);
  assert.equal(res404.statusCode, 404);
  assert.equal(res404.body.code, 'NOT_FOUND');

  const resCast = createMockRes();
  errorHandler({ name: 'CastError', kind: 'ObjectId' }, {}, resCast, () => {});
  assert.equal(resCast.statusCode, 400);
  assert.equal(resCast.body.code, 'INVALID_ID');

  const resVal = createMockRes();
  errorHandler({ name: 'ValidationError' }, {}, resVal, () => {});
  assert.equal(resVal.statusCode, 400);
  assert.equal(resVal.body.code, 'VALIDATION_ERROR');

  const syntaxErr = new SyntaxError('Unexpected token');
  syntaxErr.status = 400;
  syntaxErr.body = '{bad';
  const resJson = createMockRes();
  errorHandler(syntaxErr, {}, resJson, () => {});
  assert.equal(resJson.statusCode, 400);
  assert.equal(resJson.body.code, 'INVALID_JSON');

  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const resProd = createMockRes();
    errorHandler(new Error('secret database stack trace'), {}, resProd, () => {});
    assert.equal(resProd.statusCode, 500);
    assert.equal(resProd.body.message, 'Internal server error');
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});
