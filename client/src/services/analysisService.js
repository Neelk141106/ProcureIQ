// Clean service interface for future Express backend integration.
// Phase 2 does NOT make fake API calls or simulate completed AI extraction.

export const BACKEND_INTEGRATION_STATUS = {
  connected: false,
  note: 'Backend contract extraction, comparison, TCO, and risk APIs will be wired in Phase 3+.',
};

export async function createProcurementAnalysis() {
  throw new Error('Backend integration is not enabled yet. Upload staging is local only.');
}

export async function uploadContracts() {
  throw new Error('Backend upload API is not enabled yet. Files are staged locally.');
}

export async function fetchAnalysisDetails() {
  throw new Error('Backend analysis API is not enabled yet.');
}
