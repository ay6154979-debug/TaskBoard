import React, { useEffect, useState } from 'react';
import { UserPlus, Trash2, AlertCircle, Crown } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { getAvatarColor, getInitials } from '../../utils/avatarUtils';
import { DEMO_USERS } from '../../services/authService';
import './BoardModals.css';

export function ManageMembersModal({
  isOpen,
  board,
  onClose,
  onAddMember,
  onRemoveMember,
}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setEmail('');
    setError('');
    setIsAdding(false);
    setRemovingId(null);
  }, [isOpen, board?.id]);

  async function handleInvite(e) {
    e.preventDefault();
    if (!email.trim()) {
      setError('Enter a teammate email address to invite.');
      return;
    }

    setError('');
    setIsAdding(true);
    try {
      await onAddMember?.(board.id, email);
      setEmail('');
    } catch (err) {
      setError(err.message || 'Could not add member.');
    } finally {
      setIsAdding(false);
    }
  }

  async function handleRemove(userId) {
    setError('');
    setRemovingId(userId);
    try {
      await onRemoveMember?.(board.id, userId);
    } catch (err) {
      setError(err.message || 'Could not remove member.');
    } finally {
      setRemovingId(null);
    }
  }

  const members = board?.members || [];
  const isBoardOwner = board?.role === 'owner';
  const invitableHints = DEMO_USERS.filter(
    (u) => !members.some((m) => m.email.toLowerCase() === u.email.toLowerCase())
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Board Members"
      subtitle={
        isBoardOwner
          ? `Manage who can view and collaborate on "${board?.name || ''}".`
          : `People collaborating on "${board?.name || ''}".`
      }
    >
      <div className="members-modal">
        {error && (
          <div className="modal-alert" role="alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {isBoardOwner && (
          <>
            <form className="invite-row" onSubmit={handleInvite} noValidate>
              <Input
                placeholder="Invite registered user by email..."
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
              <Button
                type="submit"
                variant="primary"
                loading={isAdding}
                leftIcon={<UserPlus size={16} />}
              >
                Invite
              </Button>
            </form>

            {invitableHints.length > 0 && (
              <div className="invite-hints">
                <span>Quick add:</span>
                {invitableHints.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    className="invite-hint-chip"
                    onClick={() => setEmail(u.email)}
                  >
                    {u.email}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        <ul className="members-list">
          {members.map((member) => {
            const isOwner = member.role === 'owner';
            return (
              <li key={member.user_id} className="members-list__item">
                <div className="members-list__person">
                  <span
                    className="members-list__avatar"
                    style={{
                      backgroundColor: getAvatarColor(member.user_id ?? member.email),
                    }}
                  >
                    {getInitials(member.name)}
                  </span>
                  <div>
                    <div className="members-list__name">{member.name}</div>
                    <div className="members-list__email">{member.email}</div>
                  </div>
                </div>

                {isOwner ? (
                  <span className="board-role-badge board-role-badge--owner">
                    <Crown size={11} /> Owner
                  </span>
                ) : isBoardOwner ? (
                  <button
                    type="button"
                    className="member-remove-btn"
                    disabled={removingId === member.user_id}
                    onClick={() => handleRemove(member.user_id)}
                    aria-label={`Remove ${member.name}`}
                    title="Remove member"
                  >
                    <Trash2 size={15} />
                    <span>{removingId === member.user_id ? 'Removing...' : 'Remove'}</span>
                  </button>
                ) : (
                  <span className="board-role-badge board-role-badge--member">
                    Member
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Modal>
  );
}
