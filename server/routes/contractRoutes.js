import { Router } from 'express';
import {
  analyzeContract,
  getContractById,
  listContracts,
} from '../controllers/contractController.js';
import {
  getContractRisks,
  getContractTco,
  runContractRiskAnalysis,
  runContractTcoAnalysis,
} from '../controllers/intelligenceController.js';
import { uploadSinglePdf } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', listContracts);
router.post('/analyze', uploadSinglePdf, analyzeContract);
router.get('/:id/risks', getContractRisks);
router.post('/:id/analyze-risks', runContractRiskAnalysis);
router.get('/:id/tco', getContractTco);
router.post('/:id/analyze-tco', runContractTcoAnalysis);
router.get('/:id', getContractById);

export default router;
