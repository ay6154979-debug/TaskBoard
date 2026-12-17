import { Board } from '../models/Board.js';
import { Column } from '../models/Column.js';
import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import { User } from '../models/User.js';
import {
  isValidId,
  loadBoardAndCheckMember,
  loadBoardAndCheckOwner,
} from '../middleware/boardAccessMiddleware.js';
import {
  buildBoardDetail,
  buildBoardSummary,
  mapTask,
} from '../utils/boardSerializer.js';

const BOARD_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#EC4899',
];

export async function listBoards(req, res, next) {
  try {
    const userId = req.user.id;
    const boards = await Board.find({
      $or: [{ ownerId: userId }, { 'members.userId': userId }],
    }).sort({ createdAt: -1 });

    const summaries = await Promise.all(
      boards.map((b) => buildBoardSummary(b, userId))
    );

    return res.status(200).json({ boards: summaries });
  } catch (err) {
    return next(err);
  }
}

export async function createBoard(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();

    if (!name) {
      return res.status(400).json({ message: 'Board name is required.' });
    }

    const existingCount = await Board.countDocuments({ ownerId: req.user.id });
    const accentColor = BOARD_COLORS[existingCount % BOARD_COLORS.length];

    const board = await Board.create({
      name,
      description,
      ownerId: req.user.id,
      accentColor,
      members: [{ userId: req.user.id, role: 'owner' }],
    });

    // BRD-2: Auto-create 3 default columns
    await Column.insertMany([
      { boardId: board._id, name: 'To Do', position: 0 },
      { boardId: board._id, name: 'In Progress', position: 1 },
      { boardId: board._id, name: 'Done', position: 2 },
    ]);

    const summary = await buildBoardSummary(board, req.user.id);
    return res.status(201).json({ board: summary });
  } catch (err) {
    return next(err);
  }
}

export async function getBoard(req, res, next) {
  try {
    const board = await loadBoardAndCheckMember(req.params.id, req.user.id);
    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}

export async function updateBoard(req, res, next) {
  try {
    const board = await loadBoardAndCheckOwner(req.params.id, req.user.id);
    const name = String(req.body?.name || '').trim();
    const description =
      req.body?.description !== undefined
        ? String(req.body.description).trim()
        : board.description;

    if (!name) {
      return res.status(400).json({ message: 'Board name is required.' });
    }

    board.name = name;
    board.description = description;
    await board.save();

    const summary = await buildBoardSummary(board, req.user.id);
    return res.status(200).json({ board: summary });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBoard(req, res, next) {
  try {
    const board = await loadBoardAndCheckOwner(req.params.id, req.user.id);

    await Promise.all([
      Comment.deleteMany({ boardId: board._id }),
      Task.deleteMany({ boardId: board._id }),
      Column.deleteMany({ boardId: board._id }),
      Board.deleteOne({ _id: board._id }),
    ]);

    return res.status(200).json({ message: 'Board deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function addMember(req, res, next) {
  try {
    const board = await loadBoardAndCheckOwner(req.params.id, req.user.id);
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: 'Email address is required.' });
    }

    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      return res.status(404).json({ message: 'No registered user found with that email address.' });
    }

    const alreadyMember = board.members.some(
      (m) => String(m.userId) === String(userToAdd._id)
    );
    if (alreadyMember) {
      return res.status(409).json({ message: `${userToAdd.name} is already a member of this board.` });
    }

    board.members.push({ userId: userToAdd._id, role: 'member' });
    await board.save();

    const summary = await buildBoardSummary(board, req.user.id);
    return res.status(201).json({ board: summary });
  } catch (err) {
    return next(err);
  }
}

export async function removeMember(req, res, next) {
  try {
    const board = await loadBoardAndCheckOwner(req.params.id, req.user.id);
    const targetUserId = req.params.userId;

    if (!isValidId(targetUserId)) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (String(board.ownerId) === String(targetUserId)) {
      return res.status(400).json({ message: 'The board owner cannot be removed.' });
    }

    const beforeCount = board.members.length;
    board.members = board.members.filter(
      (m) => String(m.userId) !== String(targetUserId)
    );
    if (board.members.length === beforeCount) {
      return res.status(404).json({ message: 'Member not found on this board.' });
    }

    await Promise.all([
      board.save(),
      Task.updateMany(
        { boardId: board._id, assigneeId: targetUserId },
        { $set: { assigneeId: null } }
      ),
    ]);

    const summary = await buildBoardSummary(board, req.user.id);
    return res.status(200).json({ board: summary });
  } catch (err) {
    return next(err);
  }
}

export async function searchBoardTasks(req, res, next) {
  try {
    const board = await loadBoardAndCheckMember(req.params.id, req.user.id);
    const { q = '', priority = '', assignee = '' } = req.query;

    const filter = { boardId: board._id };
    if (priority && ['Low', 'Medium', 'High'].includes(String(priority))) {
      filter.priority = String(priority);
    }
    if (assignee === 'me') {
      filter.assigneeId = req.user.id;
    } else if (assignee === 'unassigned') {
      filter.assigneeId = null;
    } else if (assignee && isValidId(String(assignee))) {
      filter.assigneeId = String(assignee);
    }

    const keyword = String(q).trim();
    if (keyword) {
      const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const tasks = await Task.find(filter).sort({ position: 1, createdAt: 1 });
    return res.status(200).json({ tasks: tasks.map((t) => mapTask(t)) });
  } catch (err) {
    return next(err);
  }
}
