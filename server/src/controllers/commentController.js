import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';
import { isValidId, loadBoardAndCheckMember } from '../middleware/boardAccessMiddleware.js';
import { buildBoardDetail, mapComment } from '../utils/boardSerializer.js';

export async function addComment(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const board = await loadBoardAndCheckMember(task.boardId, req.user.id);
    const content = String(req.body?.content || '').trim();
    if (!content) {
      return res.status(400).json({ message: 'Comment content is required.' });
    }

    const comment = await Comment.create({
      boardId: board._id,
      taskId: task._id,
      userId: req.user.id,
      authorName: req.user.name,
      content,
    });

    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(201).json({
      comment: mapComment(comment),
      board: detail,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteComment(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const board = await loadBoardAndCheckMember(comment.boardId, req.user.id);
    if (String(comment.userId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    await Comment.deleteOne({ _id: comment._id });
    const detail = await buildBoardDetail(board._id, req.user.id);
    return res.status(200).json({ board: detail });
  } catch (err) {
    return next(err);
  }
}
