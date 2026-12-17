import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  LogOut,
  Kanban,
} from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import './Sidebar.css';

export function Sidebar({
  boards = [],
  user,
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
  onOpenCreateBoard,
  onLogout,
}) {
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard';

  useEffect(() => {
    if (!isMobileOpen) return;
    function handleKey(e) {
      if (e.key === 'Escape') onCloseMobile?.();
    }
    document.addEventListener('keydown', handleKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prev;
    };
  }, [isMobileOpen, onCloseMobile]);

  const initials = getInitials(user?.name || user?.email);
  const avatarBg = getAvatarColor(user?.id ?? user?.email ?? 0);

  return (
    <>
      {isMobileOpen && (
        <div
          className="tb-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={[
          'tb-sidebar',
          isCollapsed ? 'tb-sidebar--collapsed' : '',
          isMobileOpen ? 'tb-sidebar--mobile-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="Primary navigation"
      >
        <div className="tb-sidebar__top">
          <Link
            to="/dashboard"
            className="tb-sidebar__brand"
            onClick={onCloseMobile}
            title="TaskBoard Dashboard"
          >
            {isCollapsed ? (
              <span className="tb-sidebar__mini-logo" aria-hidden="true">
                <Kanban size={20} />
              </span>
            ) : (
              <BrandLogo variant="light" />
            )}
          </Link>

          <button
            type="button"
            className="tb-sidebar__close-mobile"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>

          <button
            type="button"
            className="tb-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <nav className="tb-sidebar__nav">
          <Link
            to="/dashboard"
            className={`tb-nav-item ${isDashboard ? 'is-active' : ''}`}
            onClick={onCloseMobile}
            title="Dashboard"
          >
            <LayoutGrid size={18} aria-hidden="true" />
            <span className="tb-nav-item__label">Dashboard</span>
          </Link>

          <button
            type="button"
            className="tb-nav-item tb-nav-item--action"
            onClick={() => {
              onCloseMobile?.();
              onOpenCreateBoard?.();
            }}
            title="Create new board"
          >
            <Plus size={18} aria-hidden="true" />
            <span className="tb-nav-item__label">New Board</span>
          </button>
        </nav>

        <div className="tb-sidebar__section">
          {!isCollapsed && (
            <div className="tb-sidebar__section-title">
              <span>Workspaces</span>
              <span>{boards.length}</span>
            </div>
          )}

          <div className="tb-sidebar__boards">
            {boards.length === 0 ? (
              !isCollapsed && (
                <p className="tb-sidebar__empty">No boards yet</p>
              )
            ) : (
              boards.map((board) => {
                const active = location.pathname === `/boards/${board.id}`;
                return (
                  <Link
                    key={board.id}
                    to={`/boards/${board.id}`}
                    className={`tb-board-nav ${active ? 'is-active' : ''}`}
                    onClick={onCloseMobile}
                    title={board.name}
                  >
                    <span
                      className="tb-board-nav__dot"
                      style={{ backgroundColor: board.accent_color || '#4F46E5' }}
                      aria-hidden="true"
                    />
                    <span className="tb-board-nav__name">{board.name}</span>
                    <span className="tb-board-nav__count">{board.taskCount ?? 0}</span>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="tb-sidebar__footer">
          <div className="tb-sidebar__user">
            <span
              className="tb-sidebar__avatar"
              style={{ backgroundColor: avatarBg }}
              aria-hidden="true"
            >
              {initials}
            </span>
            <div className="tb-sidebar__user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button
            type="button"
            className="tb-sidebar__logout"
            onClick={() => {
              onCloseMobile?.();
              onLogout?.();
            }}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
            <span className="tb-nav-item__label">Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
