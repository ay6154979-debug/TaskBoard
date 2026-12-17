import React, { useState } from 'react';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function DeleteColumnModal({ isOpen, column, taskCount = 0, onClose, onConfirm }) {
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm() {
    if (!column) return;
    setError('');
    setIsDeleting(true);
    try {
      await onConfirm?.(column.id);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Could not delete column.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Delete Column"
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
            Deleting <strong>{column?.name}</strong> will permanently remove this column
            {taskCount > 0
              ? ` and all ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'} inside it.`
              : '.'}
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
            {isDeleting ? 'Deleting...' : 'Delete column'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
