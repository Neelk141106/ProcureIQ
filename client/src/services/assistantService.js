import api, { API_BASE_URL } from './api.js';

export const ASSISTANT_STATUS = {
  enabled: true,
  model: 'Google Gemini · Evidence-grounded retrieval',
  note: 'Answers are grounded strictly in selected MongoDB contracts, structured extraction, risk/TCO findings, and stored PDF excerpts.',
};

export async function askProcurementAssistant({ question, contractIds }) {
  const requestUrl = `${API_BASE_URL}/assistant/chat`;
  try {
    const { data } = await api.post(
      '/assistant/chat',
      { question, contractIds },
      { timeout: 120000 }
    );
    if (!data?.success) {
      const err = new Error(data?.message || 'Assistant request failed.');
      err.code = data?.code || 'ASSISTANT_FAILED';
      throw err;
    }
    return data.answer;
  } catch (error) {
    if (!error?.response && error?.code === 'ASSISTANT_FAILED') {
      throw error;
    }
    const serverMessage = error?.response?.data?.message;
    const status = error?.response?.status;
    const code = error?.response?.data?.code || error?.code;
    const message = serverMessage
      ? `${serverMessage}${status ? ` (${status})` : ''}`
      : `Unable to reach POST ${requestUrl} (${error?.message || 'Network Error'}).`;
    const err = new Error(message);
    err.code = code || 'REQUEST_FAILED';
    err.status = status ?? null;
    throw err;
  }
}
