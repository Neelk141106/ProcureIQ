import { Router } from 'express';
import { getDashboardIntelligence } from '../controllers/intelligenceController.js';

const router = Router();

router.get('/intelligence', getDashboardIntelligence);

export default router;
