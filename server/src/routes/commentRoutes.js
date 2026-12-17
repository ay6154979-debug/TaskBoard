import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { deleteComment } from '../controllers/commentController.js';

const router = Router();

router.use(requireAuth);

router.delete('/:id', deleteComment);

export default router;
