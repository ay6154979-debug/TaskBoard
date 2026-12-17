import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

export function Modal({ isOpen, onClose, title, subtitle, children, size = 'md' }) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose?.();
    }

    document.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="tb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tb-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className={`tb-modal tb-modal--${size}`}>
        <div className="tb-modal__header">
          <div>
            <h3 id="tb-modal-title" className="tb-modal__title">
              {title}
            </h3>
            {subtitle && <p className="tb-modal__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="tb-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <div className="tb-modal__body">{children}</div>
      </div>
    </div>
  );
}
