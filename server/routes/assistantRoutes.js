import { Router } from 'express';
import { postAssistantChat } from '../controllers/intelligenceController.js';

const router = Router();

router.post('/chat', postAssistantChat);

export default router;
