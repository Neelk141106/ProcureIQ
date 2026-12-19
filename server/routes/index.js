import { Router } from 'express';
import contractRoutes from './contractRoutes.js';
import healthRoutes from './healthRoutes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/contracts', contractRoutes);

export default router;

