import { getMongoStatus } from '../config/db.js';
import { getGeminiStatus } from '../config/gemini.js';

export function getRootInfo() {
  return {
    name: 'ProcureIQ API',
    status: 'ok',
    message: 'ProcureIQ backend foundation is running.',
    endpoints: {
      health: '/api/health',
      listContracts: 'GET /api/contracts',
      getContractById: 'GET /api/contracts/:id',
      analyzeContract: 'POST /api/contracts/analyze',
      compareVendors: 'POST /api/vendors/compare',
    },
  };
}

export function getHealthStatus() {
  return {
    success: true,
    message: 'ProcureIQ API is running',
    status: 'healthy',
    service: 'ProcureIQ API',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    integrations: {
      mongodb: getMongoStatus(),
      gemini: getGeminiStatus(),
    },
  };
}

