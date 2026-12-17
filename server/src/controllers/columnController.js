import { Column } from '../models/Column.js';
import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import {
  isValidId,
  loadBoardAndCheckMember,
  loadBoardAndCheckOwner,
} from '../middleware/boardAccessMiddleware.js';
import { buildBoardDetail } from '../utils/boardSerializer.js';

export async function createColumn(req, res, next) {
  try {
    const board = await loadBoardAndCheckMember(req.params.id, req.user.id);
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ message: 'Column name is required.' });
    }

    const count = await Column.countDocuments({ boardId: board._id });
    const column = await Column.create({
      boardId: board._id,
      name,
      position: count,
    });

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(201).json({
      column: {
        id: String(column._id),
        board_id: String(column.boardId),
        name: column.name,
        position: column.position,
      },
      board: detail,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateColumn(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const column = await Column.findById(req.params.id);
    if (!column) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const board = await loadBoardAndCheckMember(column.boardId, req.user.id);

    if (typeof req.body?.name === 'string') {
      const trimmed = req.body.name.trim();
      if (!trimmed) {
        return res.status(400).json({ message: 'Column name cannot be empty.' });
      }
      column.name = trimmed;
      await column.save();
    }

    if (typeof req.body?.position === 'number') {
      const columns = await Column.find({ boardId: board._id }).sort({ position: 1 });
      const currentIdx = columns.findIndex((c) => String(c._id) === String(column._id));
      const targetIdx = Math.max(0, Math.min(req.body.position, columns.length - 1));

      if (currentIdx !== -1 && currentIdx !== targetIdx) {
        const [moved] = columns.splice(currentIdx, 1);
        columns.splice(targetIdx, 0, moved);
        await Promise.all(
          columns.map((c, idx) =>
            Column.updateOne({ _id: c._id }, { $set: { position: idx } })
          )
        );
      }
    }

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}

export async function deleteColumn(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const column = await Column.findById(req.params.id);
    if (!column) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const board = await loadBoardAndCheckOwner(column.boardId, req.user.id);

    const tasksInCol = await Task.find({ columnId: column._id }).select('_id');
    const taskIds = tasksInCol.map((t) => t._id);

    await Promise.all([
      Comment.deleteMany({ taskId: { $in: taskIds } }),
      Task.deleteMany({ columnId: column._id }),
      Column.deleteOne({ _id: column._id }),
    ]);

    const remaining = await Column.find({ boardId: board._id }).sort({ position: 1 });
    await Promise.all(
      remaining.map((c, idx) =>
        Column.updateOne({ _id: c._id }, { $set: { position: idx } })
      )
    );

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}
