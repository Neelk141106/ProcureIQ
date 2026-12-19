import { Router } from 'express';
import { compareVendors } from '../controllers/vendorController.js';

const router = Router();

router.post('/compare', compareVendors);

export default router;
