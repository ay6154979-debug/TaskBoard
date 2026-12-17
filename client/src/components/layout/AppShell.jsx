import React, { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { CreateEditBoardModal } from '../dashboard/CreateEditBoardModal';
import { createBoard, fetchBoards } from '../../services/boardService';
import './AppShell.css';

function getInitialCollapsed() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 768 && window.innerWidth < 1024;
}

export function AppShell({
  user,
  pageTitle,
  onLogout,
  boards: externalBoards,
  onBoardCreated,
  children,
}) {
  const [sidebarBoards, setSidebarBoards] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(getInitialCollapsed);
  const [createOpen, setCreateOpen] = useState(false);

  const loadSidebarBoards = useCallback(async () => {
    try {
      const data = await fetchBoards();
      setSidebarBoards(data);
    } catch {
      // Page-level views handle error states explicitly
    }
  }, []);

  useEffect(() => {
    if (externalBoards) {
      setSidebarBoards(externalBoards);
    } else {
      loadSidebarBoards();
    }
  }, [externalBoards, loadSidebarBoards]);

  useEffect(() => {
    function handleResize() {
      const w = window.innerWidth;
      if (w >= 768 && w < 1024) {
        setIsCollapsed(true);
        setMobileMenuOpen(false);
      } else if (w >= 1024) {
        setIsCollapsed(false);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  async function handleCreateBoard(payload) {
    const created = await createBoard(payload);
    setSidebarBoards((prev) => [created, ...prev]);
    onBoardCreated?.(created);
  }

  const sidebarWidth = isCollapsed
    ? 'var(--sidebar-collapsed-width)'
    : 'var(--sidebar-width)';

  return (
    <div
      className="app-shell"
      style={{ '--active-sidebar-width': sidebarWidth }}
    >
      <Sidebar
        boards={sidebarBoards}
        user={user}
        isMobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        onOpenCreateBoard={() => setCreateOpen(true)}
        onLogout={onLogout}
      />

      <Navbar
        user={user}
        pageTitle={pageTitle}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenCreateBoard={() => setCreateOpen(true)}
        onLogout={onLogout}
      />

      <div className="app-shell__content">{children}</div>

      <CreateEditBoardModal
        isOpen={createOpen}
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateBoard}
      />
    </div>
  );
}
