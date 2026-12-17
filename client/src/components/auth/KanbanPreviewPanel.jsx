import React from 'react';
import { Calendar, MessageSquare, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import './KanbanPreviewPanel.css';

const PREVIEW_COLUMNS = [
  {
    title: 'To Do',
    count: 3,
    cards: [
      {
        title: 'Design MongoDB board & task schema',
        priority: 'High',
        priorityTone: 'high',
        due: 'Dec 3',
        comments: 4,
        initials: 'AR',
        avatarColor: '#4F46E5',
      },
      {
        title: 'Add column reorder API endpoint',
        priority: 'Low',
        priorityTone: 'low',
        due: 'Dec 6',
        comments: 1,
        initials: 'MC',
        avatarColor: '#0EA5E9',
      },
    ],
  },
  {
    title: 'In Progress',
    count: 2,
    cards: [
      {
        title: 'Implement HTML5 drag & drop cards',
        priority: 'High',
        priorityTone: 'high',
        due: 'Overdue',
        overdue: true,
        comments: 6,
        initials: 'AR',
        avatarColor: '#4F46E5',
      },
      {
        title: 'Build JWT auth middleware',
        priority: 'Medium',
        priorityTone: 'medium',
        due: 'Dec 4',
        comments: 2,
        initials: 'MC',
        avatarColor: '#0EA5E9',
      },
    ],
  },
  {
    title: 'Done',
    count: 4,
    cards: [
      {
        title: 'Set up login & token storage',
        priority: 'Medium',
        priorityTone: 'medium',
        due: 'Done',
        comments: 3,
        initials: 'AR',
        avatarColor: '#10B981',
      },
    ],
  },
];

export function KanbanPreviewPanel() {
  return (
    <aside className="hero-panel" aria-label="TaskBoard product overview">
      <div className="hero-panel__glow hero-panel__glow--top" aria-hidden="true" />
      <div className="hero-panel__glow hero-panel__glow--bottom" aria-hidden="true" />
      <div className="hero-panel__grid" aria-hidden="true" />

      <div className="hero-panel__inner">
        <header className="hero-panel__header">
          <BrandLogo variant="dark" />
          <span className="hero-panel__badge">MVP Workspace</span>
        </header>

        <div className="hero-panel__copy">
          <h1>
            Ship projects clearly, <span>one column at a time.</span>
          </h1>
          <p>
            Organize sprints, assign teammates, track due dates, and move cards effortlessly
            across your boards.
          </p>
        </div>

        <div className="preview-board" aria-hidden="true">
          <div className="preview-board__topbar">
            <div className="preview-board__dots">
              <span />
              <span />
              <span />
            </div>
            <span className="preview-board__title">Internship Sprint Board</span>
            <div className="preview-board__members">
              <span style={{ background: '#4F46E5' }}>AR</span>
              <span style={{ background: '#0EA5E9' }}>MC</span>
            </div>
          </div>

          <div className="preview-board__columns">
            {PREVIEW_COLUMNS.map((col) => (
              <div key={col.title} className="preview-col">
                <div className="preview-col__header">
                  <span>{col.title}</span>
                  <span className="preview-col__count">{col.count}</span>
                </div>

                <div className="preview-col__cards">
                  {col.cards.map((card) => (
                    <div key={card.title} className="preview-card">
                      <span className={`preview-pill preview-pill--${card.priorityTone}`}>
                        {card.priority}
                      </span>
                      <p className="preview-card__title">{card.title}</p>
                      <div className="preview-card__meta">
                        <span
                          className={`preview-card__due ${
                            card.overdue ? 'preview-card__due--overdue' : ''
                          }`}
                        >
                          <Calendar size={11} />
                          {card.due}
                        </span>
                        <span className="preview-card__comments">
                          <MessageSquare size={11} />
                          {card.comments}
                        </span>
                        <span
                          className="preview-card__avatar"
                          style={{ background: card.avatarColor }}
                        >
                          {card.initials}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <ul className="hero-panel__highlights">
          <li>
            <Layers size={16} />
            <span>Drag &amp; drop positioning</span>
          </li>
          <li>
            <ShieldCheck size={16} />
            <span>Owner &amp; member permissions</span>
          </li>
          <li>
            <CheckCircle2 size={16} />
            <span>Priority &amp; overdue tracking</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
