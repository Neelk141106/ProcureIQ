import { GoogleGenAI } from '@google/genai';

const GEMINI_PLACEHOLDER = 'your_gemini_api_key';

export function isGeminiConfigured() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== GEMINI_PLACEHOLDER);
}

export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    return null;
  }

  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export function getGeminiStatus() {
  return isGeminiConfigured() ? 'configured' : 'not_configured';
}

