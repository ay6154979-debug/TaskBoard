import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GitPullRequest,
  FolderGit2,
  Cpu,
  BarChart3,
  FlaskConical,
  Settings,
  Webhook,
  Menu,
  X,
  LogOut,
  Kanban,
  ShieldCheck,
} from 'lucide-react';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import './AutoReviewShell.css';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/boards', label: 'TaskBoard', icon: Kanban },
      { to: '/reviews', label: 'Reviews', icon: GitPullRequest },
      { to: '/repositories', label: 'Repositories', icon: FolderGit2 },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/pipeline', label: 'Agent Pipeline', icon: Cpu },
      { to: '/evaluation', label: 'Evaluation', icon: BarChart3 },
      { to: '/ablation', label: 'Ablation Studies', icon: FlaskConical },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/webhooks', label: 'Webhooks', icon: Webhook },
    ],
  },
];

export function AutoReviewShell({ user, title, subtitle, actions, onLogout, children }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="ar-shell">
      {mobileOpen && (
        <div
          className="ar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`ar-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="AutoReview Navigation">
        <div className="ar-sidebar__brand">
          <div className="ar-brand-mark">
            <ShieldCheck size={20} />
          </div>
          <div className="ar-brand-text">
            <strong>AutoReview</strong>
            <span>AI Code Intelligence</span>
          </div>
          <button
            type="button"
            className="ar-mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="ar-sidebar__nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="ar-nav-group">
              <div className="ar-nav-group__label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`ar-nav-link ${active ? 'is-active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="ar-sidebar__footer">
          <div className="ar-user-card">
            <span
              className="ar-user-avatar"
              style={{ backgroundColor: getAvatarColor(user?.id ?? user?.email) }}
            >
              {getInitials(user?.name || user?.email)}
            </span>
            <div className="ar-user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button type="button" className="ar-logout-btn" onClick={onLogout}>
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="ar-main">
        <header className="ar-topbar">
          <div className="ar-topbar__left">
            <button
              type="button"
              className="ar-hamburger"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>
          <div className="ar-topbar__right">
            <span className="ar-live-pill">
              <span className="ar-live-dot" />
              Engine Online
            </span>
            {actions}
          </div>
        </header>

        <main className="ar-content">{children}</main>
      </div>
    </div>
  );
}
