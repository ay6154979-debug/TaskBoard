import { Column } from '../models/Column.js';
import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import {
  isBoardMember,
  isValidId,
  loadBoardAndCheckMember,
} from '../middleware/boardAccessMiddleware.js';
import { buildBoardDetail, mapComment, mapTask } from '../utils/boardSerializer.js';

export async function createTask(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const column = await Column.findById(req.params.id);
    if (!column) {
      return res.status(404).json({ message: 'Column not found.' });
    }

    const board = await loadBoardAndCheckMember(column.boardId, req.user.id);
    const title = String(req.body?.title || '').trim();
    if (!title) {
      return res.status(400).json({ message: 'Task title is required.' });
    }

    const position = await Task.countDocuments({ columnId: column._id });
    const priority = ['Low', 'Medium', 'High'].includes(req.body?.priority)
      ? req.body.priority
      : 'Medium';

    const task = await Task.create({
      boardId: board._id,
      columnId: column._id,
      title,
      description: String(req.body?.description || '').trim(),
      priority,
      dueDate: String(req.body?.due_date || ''),
      assigneeId: null,
      createdBy: req.user.id,
      position,
      activity: [
        {
          userName: req.user.name,
          action: `Created task in ${column.name}`,
        },
      ],
    });

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(201).json({
      task: mapTask(task),
      board: detail,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getTaskDetail(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    await loadBoardAndCheckMember(task.boardId, req.user.id);

    const comments = await Comment.find({ taskId: task._id }).sort({ createdAt: 1 });
    const mapped = mapTask(task);
    mapped.comments = comments.map(mapComment);

    return res.status(200).json({ task: mapped });
  } catch (err) {
    return next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const board = await loadBoardAndCheckMember(task.boardId, req.user.id);

    if (typeof req.body?.title === 'string') {
      const trimmedTitle = req.body.title.trim();
      if (!trimmedTitle) {
        return res.status(400).json({ message: 'Task title cannot be empty.' });
      }
      task.title = trimmedTitle;
    }

    if (req.body?.description !== undefined) {
      task.description = String(req.body.description).trim();
    }

    if (req.body?.priority !== undefined) {
      if (!['Low', 'Medium', 'High'].includes(req.body.priority)) {
        return res.status(400).json({ message: 'Priority must be Low, Medium, or High.' });
      }
      if (task.priority !== req.body.priority) {
        task.activity.unshift({
          userName: req.user.name,
          action: `Changed priority to ${req.body.priority}`,
        });
      }
      task.priority = req.body.priority;
    }

    if (req.body?.due_date !== undefined) {
      task.dueDate = String(req.body.due_date || '');
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'assignee_id')) {
      const nextAssignee = req.body.assignee_id;
      if (!nextAssignee) {
        if (task.assigneeId) {
          task.activity.unshift({
            userName: req.user.name,
            action: 'Unassigned task',
          });
        }
        task.assigneeId = null;
      } else {
        if (!isValidId(nextAssignee) || !isBoardMember(board, nextAssignee)) {
          return res.status(400).json({ message: 'Assignee must be a member of this board.' });
        }
        if (String(task.assigneeId) !== String(nextAssignee)) {
          await board.populate('members.userId', 'name');
          const member = board.members.find(
            (m) => String(m.userId?._id || m.userId) === String(nextAssignee)
          );
          task.activity.unshift({
            userName: req.user.name,
            action: `Assigned to ${member?.userId?.name || 'teammate'}`,
          });
        }
        task.assigneeId = nextAssignee;
      }
    }

    await task.save();
    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}

export async function moveTask(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const board = await loadBoardAndCheckMember(task.boardId, req.user.id);
    const { columnId, position } = req.body || {};

    if (!isValidId(columnId)) {
      return res.status(400).json({ message: 'Valid target columnId is required.' });
    }

    const [sourceCol, targetCol] = await Promise.all([
      Column.findById(task.columnId),
      Column.findOne({ _id: columnId, boardId: board._id }),
    ]);

    if (!targetCol) {
      return res.status(404).json({ message: 'Target column not found on this board.' });
    }

    const sourceColId = String(task.columnId);
    const destColId = String(targetCol._id);

    if (sourceColId !== destColId) {
      task.activity.unshift({
        userName: req.user.name,
        action: `Moved from ${sourceCol?.name || 'column'} to ${targetCol.name}`,
      });
      task.columnId = targetCol._id;
      await task.save();

      // Re-index source column 0..n
      const sourceRemaining = await Task.find({
        boardId: board._id,
        columnId: sourceColId,
      }).sort({ position: 1, updatedAt: 1 });

      if (sourceRemaining.length > 0) {
        await Task.bulkWrite(
          sourceRemaining.map((t, idx) => ({
            updateOne: {
              filter: { _id: t._id },
              update: { $set: { position: idx } },
            },
          }))
        );
      }
    }

    // Re-index destination column with moved task inserted at clamped index
    const destOthers = await Task.find({
      boardId: board._id,
      columnId: destColId,
      _id: { $ne: task._id },
    }).sort({ position: 1, updatedAt: 1 });

    const isValidPos = Number.isInteger(position) && Number.isFinite(position);
    const insertIdx = isValidPos
      ? Math.max(0, Math.min(position, destOthers.length))
      : destOthers.length;
    destOthers.splice(insertIdx, 0, task);

    if (destOthers.length > 0) {
      await Task.bulkWrite(
        destOthers.map((t, idx) => ({
          updateOne: {
            filter: { _id: t._id },
            update: { $set: { position: idx } },
          },
        }))
      );
    }

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const board = await loadBoardAndCheckMember(task.boardId, req.user.id);
    const colId = task.columnId;

    await Promise.all([
      Comment.deleteMany({ taskId: task._id }),
      Task.deleteOne({ _id: task._id }),
    ]);

    const remaining = await Task.find({ boardId: board._id, columnId: colId }).sort({
      position: 1,
    });
    await Promise.all(
      remaining.map((t, idx) =>
        Task.updateOne({ _id: t._id }, { $set: { position: idx } })
      )
    );

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}
