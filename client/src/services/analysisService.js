import api, { API_BASE_URL } from './api.js';

const ANALYZE_PATH = '/contracts/analyze';
const ANALYZE_URL = `${API_BASE_URL}${ANALYZE_PATH}`;

export const BACKEND_INTEGRATION_STATUS = {
  connected: true,
  analyzeEndpoint: `POST ${ANALYZE_URL}`,
  note: 'Connected to Express + Gemini contract analysis endpoint.',
};

function buildErrorMessage(error, requestUrl) {
  const status = error?.response?.status;
  const responseData = error?.response?.data;
  const serverCode = responseData?.code;

  if (responseData && typeof responseData === 'object' && responseData.message) {
    const codePrefix = [status, serverCode].filter(Boolean).join(' ');
    return codePrefix
      ? `${responseData.message} (${codePrefix})`
      : responseData.message;
  }

  if (error?.response) {
    if (typeof responseData === 'string' && responseData.trim()) {
      const compactText = responseData.replace(/\s+/g, ' ').trim().slice(0, 180);
      return `HTTP ${status}: ${compactText}`;
    }
    return `HTTP ${status}${error.response.statusText ? ` ${error.response.statusText}` : ''} from ${requestUrl}.`;
  }

  if (error?.code === 'ECONNABORTED') {
    return `Request timed out (${error.code}) while calling POST ${requestUrl}. The PDF may be large or Gemini took longer than 120 seconds.`;
  }

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'this browser origin';
  const details = [error?.message || 'Network Error', error?.code]
    .filter(Boolean)
    .join(' · ');

  return `Request to POST ${requestUrl} failed before receiving a server response (${details}). Verify the backend is listening on port 5000, the route exists, and CORS allows ${origin}.`;
}

/**
 * Uploads a single PDF contract to POST /api/contracts/analyze.
 * Field name must be "file". Do not set Content-Type manually so the browser
 * attaches the correct multipart/form-data boundary.
 */
export async function analyzeContractFile(file, { onUploadProgress } = {}) {
  const formData = new FormData();
  formData.append('file', file);

  let data;
  try {
    const response = await api.post(ANALYZE_PATH, formData, {
      timeout: 120000,
      onUploadProgress: (progressEvent) => {
        if (!onUploadProgress || !progressEvent.total) return;
        const percent = Math.min(
          100,
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
        onUploadProgress(percent);
      },
    });
    data = response.data;
  } catch (error) {
    console.error('[Analysis] Upload request failed:', {
      url: ANALYZE_URL,
      method: 'POST',
      message: error?.message,
      code: error?.code,
      status: error?.response?.status,
      data: error?.response?.data,
    });

    const formattedError = new Error(buildErrorMessage(error, ANALYZE_URL));
    formattedError.code = error?.response?.data?.code || error?.code || 'REQUEST_FAILED';
    formattedError.status = error?.response?.status ?? null;
    throw formattedError;
  }

  if (!data?.success) {
    const apiError = new Error(
      data?.message || `Backend returned an unsuccessful response from POST ${ANALYZE_URL}.`
    );
    apiError.code = data?.code || 'ANALYSIS_FAILED';
    apiError.status = 200;
    throw apiError;
  }

  return data;
}

export async function fetchContracts({ page = 1, limit = 10 } = {}) {
  const { data } = await api.get('/contracts', {
    params: { page, limit },
  });
  return data;
}

export async function fetchContractById(contractId) {
  const { data } = await api.get(`/contracts/${contractId}`);
  return data;
}

export async function compareVendors({ contractIds, weights, qualityRatings }) {
  const requestUrl = `${API_BASE_URL}/vendors/compare`;
  try {
    const { data } = await api.post('/vendors/compare', {
      contractIds,
      weights,
      ...(qualityRatings ? { qualityRatings } : {}),
    });

    if (!data?.success) {
      const apiError = new Error(data?.message || 'Vendor comparison failed.');
      apiError.code = data?.code || 'COMPARISON_FAILED';
      throw apiError;
    }

    return data;
  } catch (error) {
    if (!error?.response && error?.code === 'COMPARISON_FAILED') {
      throw error;
    }
    const formattedError = new Error(buildErrorMessage(error, requestUrl));
    formattedError.code = error?.response?.data?.code || error?.code || 'REQUEST_FAILED';
    formattedError.status = error?.response?.status ?? null;
    throw formattedError;
  }
}

async function runApiCall(method, path, payload, { timeout = 60000 } = {}) {
  const requestUrl = `${API_BASE_URL}${path}`;
  try {
    const response =
      method === 'get'
        ? await api.get(path, { timeout })
        : await api.post(path, payload, { timeout });
    if (!response.data?.success) {
      const apiError = new Error(response.data?.message || `Request to ${requestUrl} failed.`);
      apiError.code = response.data?.code || 'API_ERROR';
      throw apiError;
    }
    return response.data;
  } catch (error) {
    if (!error?.response && error?.code === 'API_ERROR') {
      throw error;
    }
    const formatted = new Error(buildErrorMessage(error, requestUrl));
    formatted.code = error?.response?.data?.code || error?.code || 'REQUEST_FAILED';
    formatted.status = error?.response?.status ?? null;
    throw formatted;
  }
}

export function analyzeContractRisksApi(contractId, { force = false } = {}) {
  return runApiCall('post', `/contracts/${contractId}/analyze-risks`, { force }, { timeout: 120000 });
}

export function fetchContractRisks(contractId) {
  return runApiCall('get', `/contracts/${contractId}/risks`);
}

export function analyzeContractTcoApi(contractId, { ownershipYears = 1, force = false } = {}) {
  return runApiCall(
    'post',
    `/contracts/${contractId}/analyze-tco`,
    { ownershipYears, force },
    { timeout: 120000 }
  );
}

export function fetchContractTco(contractId, { ownershipYears = 1 } = {}) {
  return runApiCall('get', `/contracts/${contractId}/tco?years=${ownershipYears}`);
}

export function fetchVendorRecommendations(payload = null) {
  if (payload) {
    return runApiCall('post', '/vendors/recommend', payload);
  }
  return runApiCall('get', '/vendors/recommendations');
}

export function fetchDashboardIntelligence() {
  return runApiCall('get', '/dashboard/intelligence');
}

export function fetchVendorTcoComparison({ ownershipYears = 1 } = {}) {
  return runApiCall('get', `/vendors/tco-comparison?years=${ownershipYears}`);
}
