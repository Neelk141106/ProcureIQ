import { Router } from 'express';
import assistantRoutes from './assistantRoutes.js';
import contractRoutes from './contractRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import healthRoutes from './healthRoutes.js';
import vendorRoutes from './vendorRoutes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/contracts', contractRoutes);
router.use('/vendors', vendorRoutes);
router.use('/assistant', assistantRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
