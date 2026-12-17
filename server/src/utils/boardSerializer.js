import { Board } from '../models/Board.js';
import { Column } from '../models/Column.js';
import { Task } from '../models/Task.js';
import { Comment } from '../models/Comment.js';

function mapMembers(populatedBoard) {
  return (populatedBoard.members || [])
    .filter((m) => m.userId)
    .map((m) => {
      const userDoc = m.userId;
      const uid = userDoc._id ? String(userDoc._id) : String(userDoc);
      return {
        user_id: uid,
        name: userDoc.name || 'Member',
        email: userDoc.email || '',
        role: String(populatedBoard.ownerId) === uid ? 'owner' : m.role,
      };
    });
}

function mapColumn(col) {
  return {
    id: String(col._id),
    board_id: String(col.boardId),
    name: col.name,
    position: col.position,
  };
}

export function mapComment(comment) {
  return {
    id: String(comment._id),
    task_id: String(comment.taskId),
    user_id: String(comment.userId),
    author_name: comment.authorName,
    content: comment.content,
    created_at: comment.createdAt,
  };
}

export function mapTask(task, commentsByTaskId = new Map()) {
  const id = String(task._id);
  return {
    id,
    board_id: String(task.boardId),
    column_id: String(task.columnId),
    title: task.title,
    description: task.description || '',
    priority: task.priority || 'Medium',
    due_date: task.dueDate || '',
    assignee_id: task.assigneeId ? String(task.assigneeId) : null,
    created_by: String(task.createdBy),
    position: task.position ?? 0,
    created_at: task.createdAt,
    updated_at: task.updatedAt,
    comments: commentsByTaskId.get(id) || [],
    activity: [...(task.activity || [])]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((entry) => ({
        id: String(entry._id),
        user_name: entry.userName,
        action: entry.action,
        created_at: entry.createdAt,
      })),
  };
}

export async function buildBoardSummary(boardDoc, currentUserId) {
  const populated = await Board.findById(boardDoc._id).populate('members.userId', 'name email');
  const [columns, taskCount] = await Promise.all([
    Column.find({ boardId: boardDoc._id }).sort({ position: 1 }),
    Task.countDocuments({ boardId: boardDoc._id }),
  ]);

  return {
    id: String(populated._id),
    name: populated.name,
    description: populated.description || '',
    owner_id: String(populated.ownerId),
    accent_color: populated.accentColor || '#4F46E5',
    created_at: populated.createdAt,
    role: String(populated.ownerId) === String(currentUserId) ? 'owner' : 'member',
    members: mapMembers(populated),
    columns: columns.map(mapColumn),
    taskCount,
    columnCount: columns.length,
  };
}

export async function buildBoardDetail(boardId, currentUserId) {
  const [populated, columns, tasks, comments] = await Promise.all([
    Board.findById(boardId).populate('members.userId', 'name email'),
    Column.find({ boardId }).sort({ position: 1 }),
    Task.find({ boardId }).sort({ position: 1, createdAt: 1 }),
    Comment.find({ boardId }).sort({ createdAt: 1 }),
  ]);

  const commentsByTaskId = new Map();
  for (const comment of comments) {
    const tid = String(comment.taskId);
    if (!commentsByTaskId.has(tid)) commentsByTaskId.set(tid, []);
    commentsByTaskId.get(tid).push(mapComment(comment));
  }

  return {
    id: String(populated._id),
    name: populated.name,
    description: populated.description || '',
    owner_id: String(populated.ownerId),
    accent_color: populated.accentColor || '#4F46E5',
    created_at: populated.createdAt,
    role: String(populated.ownerId) === String(currentUserId) ? 'owner' : 'member',
    members: mapMembers(populated),
    columns: columns.map(mapColumn),
    tasks: tasks.map((t) => mapTask(t, commentsByTaskId)),
  };
}
