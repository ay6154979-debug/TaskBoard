import React, { useEffect, useRef, useState } from 'react';
import {
  MoreHorizontal,
  Pencil,
  Users,
  Trash2,
  CheckSquare,
  Columns3,
  ArrowUpRight,
  Crown,
} from 'lucide-react';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import './BoardCard.css';

export function BoardCard({
  board,
  onOpen,
  onEdit,
  onManageMembers,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const isOwner = board.role === 'owner';

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const visibleMembers = (board.members || []).slice(0, 4);
  const overflowCount = Math.max(0, (board.members || []).length - visibleMembers.length);

  return (
    <article
      className="board-card"
      onClick={() => onOpen?.(board)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.(board);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open board ${board.name}`}
    >
      <div
        className="board-card__accent"
        style={{ backgroundColor: board.accent_color || '#4F46E5' }}
      />

      <div className="board-card__body">
        <div className="board-card__top">
          <span
            className={`board-role-badge ${
              isOwner ? 'board-role-badge--owner' : 'board-role-badge--member'
            }`}
          >
            {isOwner && <Crown size={11} aria-hidden="true" />}
            {isOwner ? 'Owner' : 'Member'}
          </span>

          {isOwner && (
            <div
              className="board-card__menu-wrap"
              ref={menuRef}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="board-card__menu-btn"
                aria-label={`Actions for ${board.name}`}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <MoreHorizontal size={17} />
              </button>

              {menuOpen && (
                <div className="board-card__dropdown" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit?.(board);
                    }}
                  >
                    <Pencil size={14} />
                    <span>Rename / Edit</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onManageMembers?.(board);
                    }}
                  >
                    <Users size={14} />
                    <span>Manage Members</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="dropdown-danger"
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete?.(board);
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete Board</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <h3 className="board-card__title">{board.name}</h3>
        <p className="board-card__desc">
          {board.description || 'No description provided for this board.'}
        </p>

        <div className="board-card__footer">
          <div className="board-card__stats">
            <span title="Total tasks">
              <CheckSquare size={14} aria-hidden="true" />
              {board.taskCount} {board.taskCount === 1 ? 'task' : 'tasks'}
            </span>
            <span title="Columns">
              <Columns3 size={14} aria-hidden="true" />
              {board.columnCount} cols
            </span>
          </div>

          <div className="board-card__right-meta">
            <div className="board-avatars" aria-label={`${board.members?.length || 0} members`}>
              {visibleMembers.map((member) => (
                <span
                  key={member.user_id}
                  className="board-avatars__item"
                  style={{
                    backgroundColor: getAvatarColor(member.user_id ?? member.email),
                  }}
                  title={`${member.name} (${member.role})`}
                >
                  {getInitials(member.name)}
                </span>
              ))}
              {overflowCount > 0 && (
                <span className="board-avatars__item board-avatars__overflow">
                  +{overflowCount}
                </span>
              )}
            </div>
            <span className="board-card__open-arrow" aria-hidden="true">
              <ArrowUpRight size={16} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
