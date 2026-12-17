import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { TaskCard } from './TaskCard';
import './KanbanColumn.css';

export function KanbanColumn({
  column,
  allColumns = [],
  tasks,
  members,
  isFirst,
  isLast,
  isOwner,
  isSingleFocus = false,
  draggingTaskId,
  dragOverTarget,
  onDragStartTask,
  onDragEndTask,
  onDragOverColumn,
  onDragOverTask,
  onDropOnColumn,
  onDropOnTask,
  onMoveTaskToColumn,
  onQuickAddTask,
  onRenameColumn,
  onMoveColumn,
  onRequestDeleteColumn,
  onSelectTask,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(column.name);

  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);

  const menuRef = useRef(null);
  const addInputRef = useRef(null);

  useEffect(() => {
    setRenameValue(column.name);
  }, [column.name]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  useEffect(() => {
    if (isAddingTask) {
      addInputRef.current?.focus();
    }
  }, [isAddingTask]);

  async function handleSaveRename(e) {
    e?.preventDefault();
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === column.name) {
      setRenameValue(column.name);
      setIsRenaming(false);
      return;
    }
    await onRenameColumn?.(column.id, trimmed);
    setIsRenaming(false);
  }

  async function handleAddTaskSubmit(e) {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    setIsSubmittingTask(true);
    try {
      await onQuickAddTask?.(column.id, trimmed);
      setNewTaskTitle('');
      addInputRef.current?.focus();
    } finally {
      setIsSubmittingTask(false);
    }
  }

  const isColumnHighlighted =
    dragOverTarget?.columnId === column.id && draggingTaskId !== null;

  return (
    <section
      className={[
        'kanban-col',
        isColumnHighlighted ? 'kanban-col--drag-over' : '',
        isSingleFocus ? 'kanban-col--single' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`${column.name} column`}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOverColumn?.(column.id);
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDropOnColumn?.(column.id);
      }}
    >
      <header className="kanban-col__header">
        {isRenaming ? (
          <form className="kanban-col__rename-form" onSubmit={handleSaveRename}>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setRenameValue(column.name);
                  setIsRenaming(false);
                }
              }}
              autoFocus
              aria-label="Column name"
            />
            <button type="submit" className="col-icon-btn" aria-label="Save column name">
              <Check size={15} />
            </button>
            <button
              type="button"
              className="col-icon-btn"
              onClick={() => {
                setRenameValue(column.name);
                setIsRenaming(false);
              }}
              aria-label="Cancel rename"
            >
              <X size={15} />
            </button>
          </form>
        ) : (
          <div className="kanban-col__title-row">
            <h2 onDoubleClick={() => setIsRenaming(true)} title="Double-click to rename">
              {column.name}
            </h2>
            <span className="kanban-col__count" title={`${tasks.length} tasks`}>
              {tasks.length}
            </span>
          </div>
        )}

        {!isRenaming && (
          <div className="kanban-col__menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="col-icon-btn"
              aria-label={`Options for ${column.name}`}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MoreHorizontal size={16} />
            </button>

            {menuOpen && (
              <div className="kanban-col__dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsRenaming(true);
                  }}
                >
                  <Pencil size={14} />
                  <span>Rename column</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isFirst}
                  onClick={() => {
                    setMenuOpen(false);
                    onMoveColumn?.(column.id, column.position - 1);
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>Move left</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  disabled={isLast}
                  onClick={() => {
                    setMenuOpen(false);
                    onMoveColumn?.(column.id, column.position + 1);
                  }}
                >
                  <ArrowRight size={14} />
                  <span>Move right</span>
                </button>
                {isOwner && (
                  <button
                    type="button"
                    role="menuitem"
                    className="dropdown-danger"
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestDeleteColumn?.(column);
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete column</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <div className="kanban-col__list">
        {tasks.length === 0 ? (
          <div className="kanban-col__empty">
            {isColumnHighlighted ? 'Drop task here' : 'No tasks yet'}
          </div>
        ) : (
          tasks.map((task) => {
            const isInsertBefore =
              dragOverTarget?.columnId === column.id &&
              dragOverTarget?.beforeTaskId === task.id &&
              draggingTaskId !== task.id;

            return (
              <div key={task.id} className="kanban-card-slot">
                {isInsertBefore && <div className="drop-indicator" aria-hidden="true" />}
                <TaskCard
                  task={task}
                  columns={allColumns}
                  members={members}
                  isLastColumn={isLast}
                  isDragging={draggingTaskId === task.id}
                  onDragStart={(e) => onDragStartTask?.(e, task)}
                  onDragEnd={() => onDragEndTask?.()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDragOverTask?.(column.id, task.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDropOnTask?.(column.id, task.id);
                  }}
                  onMoveToColumn={onMoveTaskToColumn}
                  onClick={() => onSelectTask?.(task)}
                />
              </div>
            );
          })
        )}
      </div>

      <footer className="kanban-col__footer">
        {isAddingTask ? (
          <form className="quick-add-form" onSubmit={handleAddTaskSubmit}>
            <textarea
              ref={addInputRef}
              rows={2}
              placeholder="Enter a task title..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddTaskSubmit(e);
                } else if (e.key === 'Escape') {
                  setIsAddingTask(false);
                  setNewTaskTitle('');
                }
              }}
            />
            <div className="quick-add-form__actions">
              <button
                type="submit"
                className="quick-add-submit"
                disabled={isSubmittingTask || !newTaskTitle.trim()}
              >
                {isSubmittingTask ? 'Adding...' : 'Add task'}
              </button>
              <button
                type="button"
                className="quick-add-cancel"
                onClick={() => {
                  setIsAddingTask(false);
                  setNewTaskTitle('');
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="quick-add-trigger"
            onClick={() => setIsAddingTask(true)}
          >
            <Plus size={15} />
            <span>Add a task</span>
          </button>
        )}
      </footer>
    </section>
  );
}
