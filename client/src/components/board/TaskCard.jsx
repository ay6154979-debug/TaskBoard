import React from 'react';
import {
  Calendar,
  MessageSquare,
  AlertCircle,
  GripVertical,
  ArrowRightLeft,
  CheckSquare,
} from 'lucide-react';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import { formatShortDate, isTaskOverdue } from '../../utils/dateUtils';
import { getLabelById } from '../../utils/labelUtils';
import './TaskCard.css';

export function TaskCard({
  task,
  columns = [],
  members = [],
  isLastColumn,
  isDragging,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onMoveToColumn,
  onClick,
}) {
  const overdue = isTaskOverdue(task.due_date, isLastColumn);
  const assignee = members.find((m) => String(m.user_id) === String(task.assignee_id)) || null;
  const commentCount = task.comments?.length || 0;
  const priorityClass = (task.priority || 'Medium').toLowerCase();
  const labels = (task.labels || []).map(getLabelById).filter(Boolean);
  const checklist = task.checklist || [];
  const checklistDone = checklist.filter((item) => item.done).length;

  return (
    <article
      className={[
        'task-card',
        overdue ? 'task-card--overdue' : '',
        isDragging ? 'task-card--dragging' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Task: ${task.title}`}
    >
      <div className="task-card__top">
        <span className={`priority-pill priority-pill--${priorityClass}`}>
          {task.priority || 'Medium'}
        </span>
        <span
          className="task-card__grip"
          aria-hidden="true"
          title="Drag to reorder or move"
        >
          <GripVertical size={15} />
        </span>
      </div>

      {labels.length > 0 && (
        <div className="task-card__labels">
          {labels.slice(0, 3).map((lbl) => (
            <span
              key={lbl.id}
              className="task-label-chip"
              style={{ color: lbl.color, backgroundColor: lbl.bg }}
            >
              {lbl.name}
            </span>
          ))}
        </div>
      )}

      <h3 className="task-card__title">{task.title}</h3>

      {task.description && (
        <p className="task-card__desc">{task.description}</p>
      )}

      {checklist.length > 0 && (
        <div className="task-card__checklist">
          <div className="task-card__checklist-meta">
            <CheckSquare size={12} />
            <span>
              {checklistDone}/{checklist.length} subtasks
            </span>
          </div>
          <div className="task-card__progress-track">
            <div
              className="task-card__progress-fill"
              style={{ width: `${Math.round((checklistDone / checklist.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="task-card__footer">
        <div className="task-card__meta">
          {task.due_date && (
            <span
              className={`task-card__due ${overdue ? 'task-card__due--overdue' : ''}`}
              title={overdue ? 'Overdue' : `Due ${task.due_date}`}
            >
              {overdue ? <AlertCircle size={12} /> : <Calendar size={12} />}
              <span>
                {overdue
                  ? `Overdue · ${formatShortDate(task.due_date)}`
                  : formatShortDate(task.due_date)}
              </span>
            </span>
          )}

          {commentCount > 0 && (
            <span className="task-card__comments" title={`${commentCount} comments`}>
              <MessageSquare size={12} />
              <span>{commentCount}</span>
            </span>
          )}
        </div>

        <div className="task-card__right">
          {columns.length > 1 && onMoveToColumn && (
            <div
              className="task-card__move-wrap"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <ArrowRightLeft size={12} className="task-card__move-icon" aria-hidden="true" />
              <select
                className="task-card__move-select"
                aria-label={`Move "${task.title}" to column`}
                value={String(task.column_id)}
                onChange={(e) => {
                  const nextColId = e.target.value;
                  if (nextColId && String(nextColId) !== String(task.column_id)) {
                    onMoveToColumn(task.id, nextColId);
                  }
                }}
              >
                {columns.map((col) => (
                  <option key={col.id} value={String(col.id)}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {assignee && (
            <span
              className="task-card__avatar"
              style={{
                backgroundColor: getAvatarColor(assignee.user_id ?? assignee.email),
              }}
              title={`Assigned to ${assignee.name}`}
            >
              {getInitials(assignee.name)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
