import React from 'react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { KanbanPreviewPanel } from '../components/auth/KanbanPreviewPanel';
import { RegisterForm } from '../components/auth/RegisterForm';
import './LoginPage.css';

export function RegisterPage({ onRegisterSuccess }) {
  return (
    <main className="auth-shell">
      <KanbanPreviewPanel />

      <section className="auth-pane" aria-label="Create account">
        <div className="auth-pane__mobile-brand">
          <BrandLogo variant="light" />
        </div>

        <div className="auth-pane__center">
          <RegisterForm onSuccess={onRegisterSuccess} />
        </div>

        <footer className="auth-pane__footer">
          <span>TaskBoard MVP · React + Node.js + MongoDB</span>
        </footer>
      </section>
    </main>
  );
}
