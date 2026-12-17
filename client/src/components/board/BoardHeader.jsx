import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Users,
  Crown,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import './BoardHeader.css';

export function BoardHeader({
  board,
  currentUser,
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  assigneeFilter,
  onAssigneeChange,
  onClearFilters,
  hasActiveFilters,
  filteredCount,
  totalCount,
  onOpenMembers,
}) {
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const isOwner = board.role === 'owner';
  const members = board.members || [];

  const activeSelectCount =
    (priorityFilter !== 'all' ? 1 : 0) + (assigneeFilter !== 'all' ? 1 : 0);

  return (
    <div className="board-header-wrap">
      <div className="board-header-top">
        <div className="board-header-title-group">
          <Link to="/dashboard" className="board-back-link">
            <ArrowLeft size={15} />
            <span>All Boards</span>
          </Link>

          <div className="board-title-row">
            <span
              className="board-color-dot"
              style={{ backgroundColor: board.accent_color || '#4F46E5' }}
              aria-hidden="true"
            />
            <h1>{board.name}</h1>
            <span
              className={`board-role-badge ${
                isOwner ? 'board-role-badge--owner' : 'board-role-badge--member'
              }`}
            >
              {isOwner && <Crown size={11} />}
              {isOwner ? 'Owner' : 'Member'}
            </span>
          </div>
          {board.description && <p className="board-header-desc">{board.description}</p>}
        </div>

        <div className="board-header-actions">
          <div className="board-avatars" aria-label={`${members.length} board members`}>
            {members.slice(0, 4).map((member) => (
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
            {members.length > 4 && (
              <span className="board-avatars__item board-avatars__overflow">
                +{members.length - 4}
              </span>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Users size={15} />}
            onClick={onOpenMembers}
          >
            {isOwner ? 'Members' : `Members (${members.length})`}
          </Button>
        </div>
      </div>

      <div className="board-filter-bar">
        <div className="board-filter-primary-row">
          <div className="board-filter-search">
            <Search size={16} className="board-filter-search__icon" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
            />
            {searchQuery && (
              <button
                type="button"
                className="board-filter-search__clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            className={`board-filter-toggle ${
              filtersExpanded || activeSelectCount > 0 ? 'is-active' : ''
            }`}
            onClick={() => setFiltersExpanded((prev) => !prev)}
            aria-expanded={filtersExpanded}
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
            {activeSelectCount > 0 && (
              <span className="board-filter-badge">{activeSelectCount}</span>
            )}
          </button>
        </div>

        <div
          className={`board-filter-controls ${
            filtersExpanded ? 'is-expanded' : ''
          }`}
        >
          <span className="board-filter-label">
            <SlidersHorizontal size={14} aria-hidden="true" />
            Filter:
          </span>

          <select
            className="board-filter-select"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>

          <select
            className="board-filter-select"
            value={assigneeFilter}
            onChange={(e) => onAssigneeChange(e.target.value)}
            aria-label="Filter by assignee"
          >
            <option value="all">All assignees</option>
            <option value="me">My tasks ({currentUser?.name})</option>
            <option value="unassigned">Unassigned</option>
            {members.map((m) => (
              <option key={m.user_id} value={String(m.user_id)}>
                {m.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <div className="board-filter-status">
              <span className="board-filter-count">
                {filteredCount} / {totalCount}
              </span>
              <button
                type="button"
                className="board-filter-reset"
                onClick={onClearFilters}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
