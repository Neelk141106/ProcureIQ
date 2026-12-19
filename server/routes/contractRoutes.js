import { Router } from 'express';
import {
  analyzeContract,
  getContractById,
  listContracts,
} from '../controllers/contractController.js';
import { uploadSinglePdf } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', listContracts);
router.get('/:id', getContractById);
router.post('/analyze', uploadSinglePdf, analyzeContract);

export default router;
