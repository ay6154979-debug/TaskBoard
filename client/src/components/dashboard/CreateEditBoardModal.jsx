import React, { useEffect, useState } from 'react';
import { Columns3, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import './BoardModals.css';

export function CreateEditBoardModal({ isOpen, mode = 'create', board = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName(isEdit && board ? board.name : '');
    setDescription(isEdit && board ? board.description || '' : '');
    setError('');
    setIsSubmitting(false);
  }, [isOpen, isEdit, board]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Board name is required.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onSubmit?.({ name, description });
      onClose?.();
    } catch (err) {
      setError(err.message || 'Could not save board.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Rename & Edit Board' : 'Create New Board'}
      subtitle={
        isEdit
          ? 'Update the board title or description.'
          : 'Organize tasks across columns with your team.'
      }
    >
      <form className="board-modal-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="modal-alert" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Board name"
          placeholder="e.g., Q4 Product Launch"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError('');
          }}
          autoFocus
        />

        <div className="tb-field">
          <label className="tb-field__label" htmlFor="board-desc">
            Description <span className="optional-tag">(optional)</span>
          </label>
          <textarea
            id="board-desc"
            className="board-textarea"
            rows={3}
            placeholder="Briefly describe what this board tracks..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {!isEdit && (
          <div className="default-cols-note">
            <Columns3 size={16} aria-hidden="true" />
            <span>
              Three default columns (<strong>To Do</strong>, <strong>In Progress</strong>,{' '}
              <strong>Done</strong>) will be created automatically.
            </span>
          </div>
        )}

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create board'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
