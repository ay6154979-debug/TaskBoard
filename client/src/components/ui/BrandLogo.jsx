import React from 'react';
import './BrandLogo.css';

export function BrandLogo({ variant = 'light', size = 'md' }) {
  return (
    <div className={`brand-logo brand-logo--${variant} brand-logo--${size}`}>
      <span className="brand-logo__mark" aria-hidden="true">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="3" width="6.5" height="22" rx="2.2" fill="currentColor" opacity="0.95" />
          <rect x="10.75" y="3" width="6.5" height="15.5" rx="2.2" fill="currentColor" opacity="0.72" />
          <rect x="19.5" y="3" width="6.5" height="19" rx="2.2" fill="#818CF8" />
        </svg>
      </span>
      <span className="brand-logo__text">
        Task<span>Board</span>
      </span>
    </div>
  );
}
