import React from 'react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { KanbanPreviewPanel } from '../components/auth/KanbanPreviewPanel';
import { LoginForm } from '../components/auth/LoginForm';
import './LoginPage.css';

export function LoginPage({ onLoginSuccess }) {
  return (
    <main className="auth-shell">
      <KanbanPreviewPanel />

      <section className="auth-pane" aria-label="Sign in">
        <div className="auth-pane__mobile-brand">
          <BrandLogo variant="light" />
        </div>

        <div className="auth-pane__center">
          <LoginForm onSuccess={onLoginSuccess} />
        </div>

        <footer className="auth-pane__footer">
          <span>TaskBoard MVP · React + Node.js + MongoDB</span>
        </footer>
      </section>
    </main>
  );
}
