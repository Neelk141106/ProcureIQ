import { Router } from 'express';
import contractRoutes from './contractRoutes.js';
import healthRoutes from './healthRoutes.js';
import vendorRoutes from './vendorRoutes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/contracts', contractRoutes);
router.use('/vendors', vendorRoutes);

export default router;

