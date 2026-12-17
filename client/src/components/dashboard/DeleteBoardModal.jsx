import React, { useState } from 'react';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import './BoardModals.css';

export function DeleteBoardModal({ isOpen, board, onClose, onConfirm }) {
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm() {
    if (!board) return;
    setError('');
    setIsDeleting(true);
    try {
      await onConfirm?.(board.id);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Failed to delete board.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Delete Board"
      subtitle="This action cannot be undone."
    >
      <div className="delete-modal-content">
        {error && (
          <div className="modal-alert" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="delete-warning-box">
          <AlertTriangle size={20} aria-hidden="true" />
          <p>
            Deleting <strong>{board?.name}</strong> will permanently remove all of its{' '}
            <strong>{board?.columnCount ?? 3} columns</strong> and{' '}
            <strong>{board?.taskCount ?? 0} tasks</strong>.
          </p>
        </div>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            className="btn-danger"
            loading={isDeleting}
            onClick={handleConfirm}
          >
            {isDeleting ? 'Deleting...' : 'Delete board'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
