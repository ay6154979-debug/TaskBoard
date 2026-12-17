import React, { useEffect, useState } from 'react';
import {
  Trash2,
  MessageSquare,
  History,
  Send,
  AlertCircle,
  ArrowRightLeft,
  Tag,
  CheckSquare,
  Plus,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import { formatTimestamp, isTaskOverdue } from '../../utils/dateUtils';
import { TASK_LABELS } from '../../utils/labelUtils';
import './TaskDetailModal.css';

export function TaskDetailModal({
  isOpen,
  task,
  columns,
  members,
  currentUser,
  onClose,
  onUpdateTask,
  onMoveTask,
  onDeleteTask,
  onAddComment,
  onDeleteComment,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [selectedColumnId, setSelectedColumnId] = useState('');
  const [labels, setLabels] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');

  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState('comments'); // 'comments' | 'activity'
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isPostingComment, setIsPostingComment] = useState(false);

  useEffect(() => {
    if (!isOpen || !task) return;
    setTitle(task.title || '');
    setDescription(task.description || '');
    setPriority(task.priority || 'Medium');
    setDueDate(task.due_date || '');
    setAssigneeId(task.assignee_id ? String(task.assignee_id) : '');
    setSelectedColumnId(String(task.column_id));
    setLabels(Array.isArray(task.labels) ? task.labels : []);
    setChecklist(Array.isArray(task.checklist) ? task.checklist : []);
    setNewSubtask('');
    setCommentText('');
    setConfirmDelete(false);
    setError('');
  }, [isOpen, task]);

  if (!task) return null;

  const lastColumnId = columns[columns.length - 1]?.id;
  const overdue = isTaskOverdue(dueDate, String(selectedColumnId) === String(lastColumnId));

  async function handleSave(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    setError('');
    setIsSaving(true);
    try {
      await onUpdateTask?.(task.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate,
        assignee_id: assigneeId || null,
        labels,
        checklist,
      });

      if (String(selectedColumnId) !== String(task.column_id)) {
        await onMoveTask?.(task.id, selectedColumnId);
      }

      onClose?.();
    } catch (err) {
      setError(err.message || 'Could not update task.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePostComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsPostingComment(true);
    setError('');
    try {
      await onAddComment?.(task.id, commentText);
      setCommentText('');
    } catch (err) {
      setError(err.message || 'Could not post comment.');
    } finally {
      setIsPostingComment(false);
    }
  }

  async function handleConfirmDelete() {
    setError('');
    setIsSaving(true);
    try {
      await onDeleteTask?.(task.id);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Could not delete task.');
      setIsSaving(false);
    }
  }

  function toggleLabel(labelId) {
    setLabels((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]
    );
  }

  function handleAddSubtask() {
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    setChecklist((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text: trimmed, done: false },
    ]);
    setNewSubtask('');
  }

  function toggleSubtask(id) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  function removeSubtask(id) {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  }

  const checklistDone = checklist.filter((i) => i.done).length;
  const comments = task.comments || [];
  const activity = task.activity || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Task Details"
      subtitle={`Task #${task.id}${overdue ? ' · Overdue' : ''}`}
      size="lg"
    >
      <div className="task-modal-grid">
        <form className="task-modal-form" onSubmit={handleSave} noValidate>
          {error && (
            <div className="modal-alert" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="Task title"
          />

          <div className="tb-field">
            <label className="tb-field__label" htmlFor="task-desc">
              Description
            </label>
            <textarea
              id="task-desc"
              className="board-textarea"
              rows={3}
              placeholder="Add acceptance criteria, links, or notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="task-modal-row">
            <div className="tb-field">
              <label className="tb-field__label" htmlFor="task-priority">
                Priority
              </label>
              <select
                id="task-priority"
                className="task-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="tb-field">
              <label className="tb-field__label" htmlFor="task-due">
                Due date
              </label>
              <input
                id="task-due"
                type="date"
                className="task-select"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="task-modal-row">
            <div className="tb-field">
              <label className="tb-field__label" htmlFor="task-assignee">
                Assignee
              </label>
              <select
                id="task-assignee"
                className="task-select"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.user_id} value={String(m.user_id)}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="tb-field">
              <label className="tb-field__label" htmlFor="task-move-col">
                <ArrowRightLeft size={12} style={{ marginRight: 4 }} />
                Move to column
              </label>
              <select
                id="task-move-col"
                className="task-select"
                value={selectedColumnId}
                onChange={(e) => setSelectedColumnId(e.target.value)}
              >
                {columns.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="tb-field">
            <span className="tb-field__label">
              <Tag size={12} style={{ marginRight: 5 }} />
              Labels
            </span>
            <div className="modal-labels-grid">
              {TASK_LABELS.map((lbl) => {
                const active = labels.includes(lbl.id);
                return (
                  <button
                    key={lbl.id}
                    type="button"
                    className={`modal-label-btn ${active ? 'is-active' : ''}`}
                    style={{
                      color: lbl.color,
                      backgroundColor: active ? lbl.bg : 'transparent',
                      borderColor: active ? lbl.color : 'var(--color-border)',
                    }}
                    onClick={() => toggleLabel(lbl.id)}
                  >
                    {lbl.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="tb-field">
            <div className="modal-checklist-header">
              <span className="tb-field__label">
                <CheckSquare size={12} style={{ marginRight: 5 }} />
                Subtasks
              </span>
              {checklist.length > 0 && (
                <span className="modal-checklist-count">
                  {checklistDone}/{checklist.length} done
                </span>
              )}
            </div>

            {checklist.length > 0 && (
              <div className="modal-checklist-items">
                {checklist.map((item) => (
                  <div key={item.id} className="modal-checklist-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleSubtask(item.id)}
                      />
                      <span className={item.done ? 'is-done' : ''}>{item.text}</span>
                    </label>
                    <button
                      type="button"
                      className="modal-checklist-del"
                      onClick={() => removeSubtask(item.id)}
                      aria-label={`Remove subtask ${item.text}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="modal-checklist-add">
              <input
                type="text"
                placeholder="Add a subtask..."
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                leftIcon={<Plus size={14} />}
                onClick={handleAddSubtask}
                disabled={!newSubtask.trim()}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="task-modal-actions">
            {confirmDelete ? (
              <div className="confirm-delete-inline">
                <span>Delete permanently?</span>
                <Button
                  type="button"
                  size="sm"
                  className="btn-danger"
                  onClick={handleConfirmDelete}
                  disabled={isSaving}
                >
                  Confirm
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <button
                type="button"
                className="task-delete-link"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                <span>Delete task</span>
              </button>
            )}

            <div className="task-modal-save-group">
              <Button variant="secondary" onClick={onClose} disabled={isSaving}>
                Close
              </Button>
              <Button type="submit" variant="primary" loading={isSaving}>
                Save changes
              </Button>
            </div>
          </div>
        </form>

        <section className="task-comments-panel" aria-label="Comments and activity">
          <div className="task-panel-tabs">
            <button
              type="button"
              className={activeTab === 'comments' ? 'is-active' : ''}
              onClick={() => setActiveTab('comments')}
            >
              <MessageSquare size={14} />
              <span>Comments ({comments.length})</span>
            </button>
            <button
              type="button"
              className={activeTab === 'activity' ? 'is-active' : ''}
              onClick={() => setActiveTab('activity')}
            >
              <History size={14} />
              <span>Activity ({activity.length})</span>
            </button>
          </div>

          {activeTab === 'comments' ? (
            <>
              <div className="comments-list">
                {comments.length === 0 ? (
                  <p className="comments-empty">
                    No comments yet. Start the discussion below.
                  </p>
                ) : (
                  comments.map((comment) => {
                    const isAuthor = comment.user_id === currentUser?.id;
                    return (
                      <div key={comment.id} className="comment-item">
                        <span
                          className="comment-item__avatar"
                          style={{
                            backgroundColor: getAvatarColor(comment.user_id),
                          }}
                        >
                          {getInitials(comment.author_name)}
                        </span>
                        <div className="comment-item__body">
                          <div className="comment-item__header">
                            <strong>{comment.author_name}</strong>
                            <span>{formatTimestamp(comment.created_at)}</span>
                            {isAuthor && (
                              <button
                                type="button"
                                className="comment-delete-btn"
                                onClick={() => onDeleteComment?.(task.id, comment.id)}
                                title="Delete your comment"
                                aria-label="Delete comment"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                          <p>{comment.content}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form className="comment-compose" onSubmit={handlePostComment}>
                <textarea
                  rows={2}
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  loading={isPostingComment}
                  disabled={!commentText.trim()}
                  leftIcon={<Send size={14} />}
                >
                  Post comment
                </Button>
              </form>
            </>
          ) : (
            <ul className="activity-list">
              {activity.length === 0 ? (
                <li className="comments-empty">No activity recorded yet.</li>
              ) : (
                activity.map((entry) => (
                  <li key={entry.id} className="activity-item">
                    <div>
                      <strong>{entry.user_name}</strong> {entry.action}
                    </div>
                    <span>{formatTimestamp(entry.created_at)}</span>
                  </li>
                ))
              )}
            </ul>
          )}
        </section>
      </div>
    </Modal>
  );
}
