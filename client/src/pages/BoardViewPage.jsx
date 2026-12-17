import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, AlertCircle, ArrowLeft, Columns3 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { BoardHeader } from '../components/board/BoardHeader';
import { KanbanColumn } from '../components/board/KanbanColumn';
import { TaskDetailModal } from '../components/board/TaskDetailModal';
import { DeleteColumnModal } from '../components/board/DeleteColumnModal';
import { ManageMembersModal } from '../components/dashboard/ManageMembersModal';
import {
  addBoardMember,
  addTaskComment,
  createColumn,
  createTask,
  deleteColumn,
  deleteTask,
  deleteTaskComment,
  fetchBoardById,
  moveTask,
  removeBoardMember,
  updateColumn,
  updateTask,
} from '../services/boardService';
import './BoardViewPage.css';

export function BoardViewPage({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Mobile column switcher: 'all' (horizontal swipe) or specific column id (single-column view)
  const [mobileColumnView, setMobileColumnView] = useState('all');

  // Search & Filter (SRC-1, SRC-2)
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  // Add column control (COL-2)
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');

  // Modals
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [deletingColumn, setDeletingColumn] = useState(null);
  const [membersOpen, setMembersOpen] = useState(false);

  // HTML5 Drag & Drop state (TSK-4)
  const [draggingTask, setDraggingTask] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError('');
      setMobileColumnView('all');
      try {
        const data = await fetchBoardById(id);
        if (active) setBoard(data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load board.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, user?.id]);

  const sortedColumns = useMemo(
    () => [...(board?.columns || [])].sort((a, b) => a.position - b.position),
    [board?.columns]
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || priorityFilter !== 'all' || assigneeFilter !== 'all';

  const filteredTasks = useMemo(() => {
    const allTasks = board?.tasks || [];
    const q = searchQuery.trim().toLowerCase();

    return allTasks.filter((task) => {
      if (q) {
        const matchesText =
          task.title.toLowerCase().includes(q) ||
          (task.description || '').toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (assigneeFilter === 'me' && String(task.assignee_id) !== String(user?.id)) {
        return false;
      }
      if (assigneeFilter === 'unassigned' && task.assignee_id) {
        return false;
      }
      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'me' &&
        assigneeFilter !== 'unassigned' &&
        String(task.assignee_id) !== assigneeFilter
      ) {
        return false;
      }

      return true;
    });
  }, [board?.tasks, searchQuery, priorityFilter, assigneeFilter, user?.id]);

  const selectedTask = useMemo(
    () => (board?.tasks || []).find((t) => String(t.id) === String(selectedTaskId)) || null,
    [board?.tasks, selectedTaskId]
  );

  // ---------- Column handlers ----------

  async function handleAddColumn(e) {
    e.preventDefault();
    if (!newColumnName.trim()) return;
    const updated = await createColumn(board.id, newColumnName);
    setBoard(updated);
    setNewColumnName('');
    setIsAddingColumn(false);
  }

  async function handleRenameColumn(columnId, name) {
    const updated = await updateColumn(board.id, columnId, { name });
    setBoard(updated);
  }

  async function handleMoveColumn(columnId, targetPosition) {
    const updated = await updateColumn(board.id, columnId, { position: targetPosition });
    setBoard(updated);
  }

  async function handleDeleteColumn(columnId) {
    const updated = await deleteColumn(board.id, columnId);
    setBoard(updated);
    if (String(mobileColumnView) === String(columnId)) {
      setMobileColumnView('all');
    }
  }

  // ---------- Task handlers ----------

  async function handleQuickAddTask(columnId, title) {
    const updated = await createTask(board.id, columnId, { title });
    setBoard(updated);
  }

  async function handleUpdateTask(taskId, updates) {
    const updated = await updateTask(board.id, taskId, updates);
    setBoard(updated);
  }

  async function handleDeleteTask(taskId) {
    const updated = await deleteTask(board.id, taskId);
    setBoard(updated);
  }

  async function handleMoveTaskToColumn(taskId, targetColumnId, targetPosition) {
    const updated = await moveTask(board.id, taskId, targetColumnId, targetPosition);
    setBoard(updated);
  }

  // ---------- Drag & Drop handlers (TSK-4) ----------

  function handleDragStartTask(e, task) {
    setDraggingTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(task.id));
  }

  function handleDragEndTask() {
    setDraggingTask(null);
    setDragOverTarget(null);
  }

  function handleDragOverColumn(columnId) {
    if (!draggingTask) return;
    setDragOverTarget((prev) =>
      prev?.columnId === columnId && prev?.beforeTaskId === null
        ? prev
        : { columnId, beforeTaskId: null }
    );
  }

  function handleDragOverTask(columnId, taskId) {
    if (!draggingTask || draggingTask.id === taskId) return;
    setDragOverTarget((prev) =>
      prev?.columnId === columnId && prev?.beforeTaskId === taskId
        ? prev
        : { columnId, beforeTaskId: taskId }
    );
  }

  async function handleDropOnColumn(targetColumnId) {
    if (!draggingTask) return;
    const taskId = draggingTask.id;
    const colTasks = (board?.tasks || [])
      .filter((t) => String(t.column_id) === String(targetColumnId) && t.id !== taskId)
      .sort((a, b) => a.position - b.position);

    setDraggingTask(null);
    setDragOverTarget(null);
    await handleMoveTaskToColumn(taskId, targetColumnId, colTasks.length);
  }

  async function handleDropOnTask(targetColumnId, targetTaskId) {
    if (!draggingTask || draggingTask.id === targetTaskId) {
      setDraggingTask(null);
      setDragOverTarget(null);
      return;
    }

    const taskId = draggingTask.id;
    const colTasksWithoutDragged = (board?.tasks || [])
      .filter((t) => String(t.column_id) === String(targetColumnId) && t.id !== taskId)
      .sort((a, b) => a.position - b.position);

    const insertIdx = colTasksWithoutDragged.findIndex((t) => t.id === targetTaskId);
    const targetPosition =
      insertIdx === -1 ? colTasksWithoutDragged.length : insertIdx;

    setDraggingTask(null);
    setDragOverTarget(null);
    await handleMoveTaskToColumn(taskId, targetColumnId, targetPosition);
  }

  // ---------- Comment & Member handlers ----------

  async function handleAddComment(taskId, content) {
    const updated = await addTaskComment(board.id, taskId, content);
    setBoard(updated);
  }

  async function handleDeleteComment(taskId, commentId) {
    const updated = await deleteTaskComment(board.id, taskId, commentId);
    setBoard(updated);
  }

  async function handleAddMember(boardId, email) {
    await addBoardMember(boardId, email);
    const fresh = await fetchBoardById(boardId);
    setBoard(fresh);
  }

  async function handleRemoveMember(boardId, userId) {
    await removeBoardMember(boardId, userId);
    const fresh = await fetchBoardById(boardId);
    setBoard(fresh);
  }

  const isSingleFocusMobile = mobileColumnView !== 'all';

  return (
    <AppShell
      user={user}
      pageTitle={board ? board.name : 'Board Workspace'}
      onLogout={onLogout}
    >
      {isLoading ? (
        <div className="board-page-state">Loading board workspace...</div>
      ) : error || !board ? (
        <div className="board-page-error-box">
          <AlertCircle size={24} />
          <h2>Unable to open board</h2>
          <p>{error || 'Board not found.'}</p>
          <Button
            variant="secondary"
            leftIcon={<ArrowLeft size={16} />}
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>
      ) : (
        <div className="board-view-container">
          <BoardHeader
            board={board}
            currentUser={user}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            assigneeFilter={assigneeFilter}
            onAssigneeChange={setAssigneeFilter}
            onClearFilters={() => {
              setSearchQuery('');
              setPriorityFilter('all');
              setAssigneeFilter('all');
            }}
            hasActiveFilters={hasActiveFilters}
            filteredCount={filteredTasks.length}
            totalCount={board.tasks?.length || 0}
            onOpenMembers={() => setMembersOpen(true)}
          />

          {/* Mobile-only column switcher: swipe all vs single-column focus */}
          <div className="mobile-col-bar" role="tablist" aria-label="Board columns">
            <button
              type="button"
              role="tab"
              aria-selected={mobileColumnView === 'all'}
              className={`mobile-col-pill ${mobileColumnView === 'all' ? 'is-active' : ''}`}
              onClick={() => setMobileColumnView('all')}
            >
              <Columns3 size={14} />
              <span>All ({sortedColumns.length})</span>
            </button>
            {sortedColumns.map((col) => {
              const count = filteredTasks.filter(
                (t) => String(t.column_id) === String(col.id)
              ).length;
              const isSelected = String(mobileColumnView) === String(col.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`mobile-col-pill ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setMobileColumnView(String(col.id))}
                >
                  <span>{col.name}</span>
                  <span className="mobile-col-pill__count">{count}</span>
                </button>
              );
            })}
          </div>

          <main
            className={`kanban-canvas ${
              isSingleFocusMobile ? 'kanban-canvas--single-mobile' : ''
            }`}
            aria-label="Kanban columns"
          >
            <div className="kanban-track">
              {sortedColumns.map((column, index) => {
                const isHiddenOnMobile =
                  isSingleFocusMobile && String(mobileColumnView) !== String(column.id);
                const columnTasks = filteredTasks
                  .filter((t) => String(t.column_id) === String(column.id))
                  .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

                return (
                  <div
                    key={column.id}
                    className={`kanban-col-wrapper ${
                      isHiddenOnMobile ? 'is-hidden-mobile' : ''
                    } ${isSingleFocusMobile ? 'is-single-mobile' : ''}`}
                  >
                    <KanbanColumn
                      column={column}
                      allColumns={sortedColumns}
                      tasks={columnTasks}
                      members={board.members || []}
                      isFirst={index === 0}
                      isLast={index === sortedColumns.length - 1}
                      isOwner={board.role === 'owner'}
                      isSingleFocus={isSingleFocusMobile}
                      draggingTaskId={draggingTask?.id ?? null}
                      dragOverTarget={dragOverTarget}
                      onDragStartTask={handleDragStartTask}
                      onDragEndTask={handleDragEndTask}
                      onDragOverColumn={handleDragOverColumn}
                      onDragOverTask={handleDragOverTask}
                      onDropOnColumn={handleDropOnColumn}
                      onDropOnTask={handleDropOnTask}
                      onMoveTaskToColumn={(tId, colId) => handleMoveTaskToColumn(tId, colId)}
                      onQuickAddTask={handleQuickAddTask}
                      onRenameColumn={handleRenameColumn}
                      onMoveColumn={handleMoveColumn}
                      onRequestDeleteColumn={(col) => setDeletingColumn(col)}
                      onSelectTask={(task) => setSelectedTaskId(task.id)}
                    />
                  </div>
                );
              })}

              <div
                className={`add-column-slot ${
                  isSingleFocusMobile ? 'is-hidden-mobile' : ''
                }`}
              >
                {isAddingColumn ? (
                  <form className="add-column-form" onSubmit={handleAddColumn}>
                    <input
                      type="text"
                      placeholder="Enter column name..."
                      value={newColumnName}
                      onChange={(e) => setNewColumnName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setIsAddingColumn(false);
                          setNewColumnName('');
                        }
                      }}
                      autoFocus
                    />
                    <div className="add-column-form__actions">
                      <Button
                        type="submit"
                        size="sm"
                        variant="primary"
                        disabled={!newColumnName.trim()}
                      >
                        Add column
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setIsAddingColumn(false);
                          setNewColumnName('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="add-column-btn"
                    onClick={() => setIsAddingColumn(true)}
                  >
                    <Plus size={16} />
                    <span>Add column</span>
                  </button>
                )}
              </div>
            </div>
          </main>
        </div>
      )}

      <TaskDetailModal
        isOpen={Boolean(selectedTask)}
        task={selectedTask}
        columns={sortedColumns}
        members={board?.members || []}
        currentUser={user}
        onClose={() => setSelectedTaskId(null)}
        onUpdateTask={handleUpdateTask}
        onMoveTask={(taskId, colId) => handleMoveTaskToColumn(taskId, colId)}
        onDeleteTask={handleDeleteTask}
        onAddComment={handleAddComment}
        onDeleteComment={handleDeleteComment}
      />

      <DeleteColumnModal
        isOpen={Boolean(deletingColumn)}
        column={deletingColumn}
        taskCount={
          deletingColumn
            ? (board?.tasks || []).filter(
                (t) => String(t.column_id) === String(deletingColumn.id)
              ).length
            : 0
        }
        onClose={() => setDeletingColumn(null)}
        onConfirm={handleDeleteColumn}
      />

      <ManageMembersModal
        isOpen={membersOpen}
        board={board}
        onClose={() => setMembersOpen(false)}
        onAddMember={handleAddMember}
        onRemoveMember={handleRemoveMember}
      />
    </AppShell>
  );
}
