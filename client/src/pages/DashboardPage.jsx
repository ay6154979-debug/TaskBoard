import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  LayoutGrid,
  FolderKanban,
  Users,
  CheckSquare,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { BoardCard } from '../components/dashboard/BoardCard';
import { CreateEditBoardModal } from '../components/dashboard/CreateEditBoardModal';
import { DeleteBoardModal } from '../components/dashboard/DeleteBoardModal';
import { ManageMembersModal } from '../components/dashboard/ManageMembersModal';
import {
  addBoardMember,
  createBoard,
  deleteBoard,
  fetchBoards,
  removeBoardMember,
  updateBoard,
} from '../services/boardService';
import './DashboardPage.css';

export function DashboardPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState(null);
  const [deletingBoard, setDeletingBoard] = useState(null);
  const [membersBoardId, setMembersBoardId] = useState(null);

  const membersBoard = useMemo(
    () => boards.find((b) => b.id === membersBoardId) || null,
    [boards, membersBoardId]
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchBoards();
        if (active) setBoards(data);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your boards.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const stats = useMemo(() => {
    const owned = boards.filter((b) => b.role === 'owner').length;
    const shared = boards.length - owned;
    const tasks = boards.reduce((sum, b) => sum + (b.taskCount || 0), 0);
    return { total: boards.length, owned, shared, tasks };
  }, [boards]);

  const filteredBoards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return boards.filter((board) => {
      if (roleFilter !== 'all' && board.role !== roleFilter) return false;
      if (!q) return true;
      return (
        board.name.toLowerCase().includes(q) ||
        (board.description || '').toLowerCase().includes(q)
      );
    });
  }, [boards, searchQuery, roleFilter]);

  async function handleCreateBoard(payload) {
    const created = await createBoard(payload);
    setBoards((prev) => [created, ...prev]);
  }

  async function handleEditBoard(payload) {
    if (!editingBoard) return;
    const updated = await updateBoard(editingBoard.id, payload);
    setBoards((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  async function handleDeleteBoard(boardId) {
    await deleteBoard(boardId);
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
  }

  async function handleAddMember(boardId, email) {
    const updated = await addBoardMember(boardId, email);
    setBoards((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  async function handleRemoveMember(boardId, userId) {
    const updated = await removeBoardMember(boardId, userId);
    setBoards((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  }

  return (
    <AppShell
      user={user}
      pageTitle="Boards Dashboard"
      boards={boards}
      onBoardCreated={(created) => setBoards((prev) => [created, ...prev])}
      onLogout={onLogout}
    >
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div className="dashboard-header__text">
            <h1>Your Boards</h1>
            <p>
              Select a board to manage columns and tasks, or create a new workspace for your
              team.
            </p>
          </div>
          <Button
            variant="primary"
            className="dashboard-create-cta"
            leftIcon={<Plus size={18} />}
            onClick={() => setCreateModalOpen(true)}
          >
            Create Board
          </Button>
        </div>

        <section className="dashboard-stats" aria-label="Workspace overview">
          <div className="stat-card">
            <span className="stat-card__icon stat-card__icon--indigo">
              <LayoutGrid size={18} />
            </span>
            <div className="stat-card__text">
              <span className="stat-card__value">{stats.total}</span>
              <span className="stat-card__label">Total Boards</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-card__icon stat-card__icon--emerald">
              <FolderKanban size={18} />
            </span>
            <div className="stat-card__text">
              <span className="stat-card__value">{stats.owned}</span>
              <span className="stat-card__label">Owned by You</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-card__icon stat-card__icon--sky">
              <Users size={18} />
            </span>
            <div className="stat-card__text">
              <span className="stat-card__value">{stats.shared}</span>
              <span className="stat-card__label">Shared With You</span>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-card__icon stat-card__icon--amber">
              <CheckSquare size={18} />
            </span>
            <div className="stat-card__text">
              <span className="stat-card__value">{stats.tasks}</span>
              <span className="stat-card__label">Active Tasks</span>
            </div>
          </div>
        </section>

        <section className="dashboard-toolbar" aria-label="Filter boards">
          <div className="dashboard-tabs" role="tablist">
            {[
              { id: 'all', label: `All (${boards.length})` },
              { id: 'owner', label: `Owned (${stats.owned})` },
              { id: 'member', label: `Shared (${stats.shared})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={roleFilter === tab.id}
                className={`dashboard-tab ${roleFilter === tab.id ? 'is-active' : ''}`}
                onClick={() => setRoleFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="dashboard-search">
            <Input
              placeholder="Search boards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search size={16} />}
            />
          </div>
        </section>

        {error && (
          <div className="dashboard-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="boards-grid" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div key={n} className="board-skeleton" />
            ))}
          </div>
        ) : filteredBoards.length === 0 ? (
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon">
              <FolderKanban size={28} />
            </div>
            <h3>{boards.length === 0 ? 'No boards yet' : 'No matching boards'}</h3>
            <p>
              {boards.length === 0
                ? 'Create your first Kanban board with To Do, In Progress, and Done columns.'
                : 'Try clearing your search keyword or switching the role filter.'}
            </p>
            {boards.length === 0 ? (
              <Button
                variant="primary"
                leftIcon={<Plus size={17} />}
                onClick={() => setCreateModalOpen(true)}
              >
                Create your first board
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                }}
              >
                Reset filters
              </Button>
            )}
          </div>
        ) : (
          <div className="boards-grid">
            {filteredBoards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onOpen={(b) => navigate(`/boards/${b.id}`)}
                onEdit={(b) => setEditingBoard(b)}
                onManageMembers={(b) => setMembersBoardId(b.id)}
                onDelete={(b) => setDeletingBoard(b)}
              />
            ))}
          </div>
        )}
      </main>

      <CreateEditBoardModal
        isOpen={createModalOpen}
        mode="create"
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateBoard}
      />

      <CreateEditBoardModal
        isOpen={Boolean(editingBoard)}
        mode="edit"
        board={editingBoard}
        onClose={() => setEditingBoard(null)}
        onSubmit={handleEditBoard}
      />

      <DeleteBoardModal
        isOpen={Boolean(deletingBoard)}
        board={deletingBoard}
        onClose={() => setDeletingBoard(null)}
        onConfirm={handleDeleteBoard}
      />

      <ManageMembersModal
        isOpen={Boolean(membersBoard)}
        board={membersBoard}
        onClose={() => setMembersBoardId(null)}
        onAddMember={handleAddMember}
        onRemoveMember={handleRemoveMember}
      />
    </AppShell>
  );
}
