import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { deleteColumn, updateColumn } from '../controllers/columnController.js';
import { createTask } from '../controllers/taskController.js';

const router = Router();

router.use(requireAuth);

router.put('/:id', updateColumn);
router.delete('/:id', deleteColumn);
router.post('/:id/tasks', createTask);

export default router;
