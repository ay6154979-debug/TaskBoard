import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  deleteTask,
  getTaskDetail,
  moveTask,
  updateTask,
} from '../controllers/taskController.js';
import { addComment } from '../controllers/commentController.js';

const router = Router();

router.use(requireAuth);

router.get('/:id', getTaskDetail);
router.put('/:id', updateTask);
router.patch('/:id/move', moveTask);
router.delete('/:id', deleteTask);
router.post('/:id/comments', addComment);

export default router;
