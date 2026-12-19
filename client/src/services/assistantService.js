// Clean service interface for future Google Gemini RAG integration.
// Phase 2 does NOT fabricate AI responses.

export const ASSISTANT_STATUS = {
  enabled: false,
  model: 'Planned: Google Gemini API (server-side)',
  note: 'Connect the backend RAG endpoint in a future phase to query uploaded contracts with source citations.',
};

export async function askProcurementAssistant() {
  throw new Error(
    'AI Procurement Assistant is not connected to the backend yet. No AI responses are generated in Phase 2.'
  );
}
