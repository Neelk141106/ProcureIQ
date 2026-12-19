import { Router } from 'express';
import {
  getVendorRecommendations,
  getVendorTcoComparison,
  postVendorRecommendations,
} from '../controllers/intelligenceController.js';
import { compareVendors } from '../controllers/vendorController.js';

const router = Router();

router.post('/compare', compareVendors);
router.post('/recommend', postVendorRecommendations);
router.get('/recommendations', getVendorRecommendations);
router.get('/tco-comparison', getVendorTcoComparison);

export default router;
