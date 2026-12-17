import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  addMember,
  createBoard,
  deleteBoard,
  getBoard,
  listBoards,
  removeMember,
  searchBoardTasks,
  updateBoard,
} from '../controllers/boardController.js';
import { createColumn } from '../controllers/columnController.js';

const router = Router();

router.use(requireAuth);

router.get('/', listBoards);
router.post('/', createBoard);
router.get('/:id', getBoard);
router.put('/:id', updateBoard);
router.delete('/:id', deleteBoard);

router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

router.post('/:id/columns', createColumn);
router.get('/:id/tasks', searchBoardTasks);

export default router;
