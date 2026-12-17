import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ChevronDown, LayoutGrid, LogOut, Plus, Sun, Moon } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import './Navbar.css';

export function Navbar({
  user,
  pageTitle = 'Workspace',
  onOpenMobileMenu,
  onOpenCreateBoard,
  onLogout,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('taskboard_theme') || 'light');
  const profileRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskboard_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!profileOpen) return;
    function handleOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    function handleKey(e) {
      if (e.key === 'Escape') setProfileOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [profileOpen]);

  const initials = getInitials(user?.name || user?.email);
  const avatarBg = getAvatarColor(user?.id ?? user?.email ?? 0);

  return (
    <header className="tb-navbar">
      <div className="tb-navbar__inner">
        <div className="tb-navbar__left">
          <button
            type="button"
            className="tb-navbar__hamburger"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <Link to="/dashboard" className="tb-navbar__mobile-brand" aria-label="TaskBoard">
            <BrandLogo variant="light" />
          </Link>

          <span className="tb-navbar__crumb">{pageTitle}</span>
        </div>

        <div className="tb-navbar__right">
          <button
            type="button"
            className="tb-theme-toggle"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {onOpenCreateBoard && (
            <Button
              variant="primary"
              size="sm"
              className="tb-navbar__create-btn"
              leftIcon={<Plus size={15} />}
              onClick={onOpenCreateBoard}
            >
              <span>New Board</span>
            </Button>
          )}

          <div className="tb-profile-menu" ref={profileRef}>
            <button
              type="button"
              className="tb-user-pill"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="User profile menu"
            >
              <span
                className="tb-user-pill__avatar"
                style={{ backgroundColor: avatarBg }}
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="tb-user-pill__name">{user?.name}</span>
              <ChevronDown size={14} className="tb-user-pill__chevron" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="tb-profile-dropdown" role="menu">
                <div className="tb-profile-dropdown__header">
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                </div>

                <Link
                  to="/dashboard"
                  className="tb-profile-dropdown__item"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                >
                  <LayoutGrid size={15} />
                  <span>All Boards</span>
                </Link>

                <button
                  type="button"
                  className="tb-profile-dropdown__item tb-profile-dropdown__item--danger"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout?.();
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
