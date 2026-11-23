import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit3, Trash2, MoreHorizontal } from 'lucide-react';
import { commentsApi } from '../../api/comments';
import { useAuth } from '../../context/AuthContext';
import CommentForm from './CommentForm';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { formatRelativeTime, getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function CommentItem({ comment, postId }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isOwner = user && comment.createdBy === user.id;

  const updateMutation = useMutation({
    mutationFn: (data) => commentsApi.update(postId, comment.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      setEditing(false);
      toast.success('Comment updated');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => commentsApi.delete(postId, comment.id),
    onMutate: async () => {
      // Optimistic update: remove from cache
      await queryClient.cancelQueries({ queryKey: ['comments', postId] });
      const prev = queryClient.getQueryData(['comments', postId]);
      queryClient.setQueryData(['comments', postId], (old) => ({
        ...old,
        content: old?.content?.filter((c) => c.id !== comment.id) || [],
      }));
      return { prev };
    },
    onSuccess: () => {
      toast.success('Comment deleted');
      setShowDeleteModal(false);
    },
    onError: (error, _, context) => {
      queryClient.setQueryData(['comments', postId], context.prev);
      toast.error(getErrorMessage(error));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
    },
  });

  if (editing) {
    return (
      <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
        <CommentForm
          onSubmit={(data) => updateMutation.mutate(data)}
          loading={updateMutation.isPending}
          initialValue={comment.body}
        />
        <button
          onClick={() => setEditing(false)}
          className="mt-2 text-xs"
          style={{ color: 'var(--color-text-tertiary)' }}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        className="p-5 rounded-xl border transition-colors"
        style={{
          borderColor: 'var(--color-border-light)',
          backgroundColor: 'var(--color-surface)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-accent-subtle)',
                color: 'var(--color-accent)',
              }}
            >
              {(comment.name?.[0] || '?').toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{comment.name || 'Anonymous'}</p>
              <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                {formatRelativeTime(comment.createdAt)}
              </p>
            </div>
          </div>

          {/* Actions menu for owner */}
          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-1 rounded transition-colors hover:bg-[var(--color-bg-alt)]"
              >
                <MoreHorizontal size={16} style={{ color: 'var(--color-text-tertiary)' }} />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0" style={{ zIndex: 99 }} onClick={() => setMenuOpen(false)} />
                  <div
                    className="absolute right-0 top-full mt-1 w-32 rounded-lg overflow-hidden border py-1"
                    style={{
                      backgroundColor: 'var(--color-bg-elevated)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-lg)',
                      zIndex: 100,
                    }}
                  >
                    <button
                      onClick={() => { setEditing(true); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)]"
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => { setShowDeleteModal(true); setMenuOpen(false); }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)]"
                      style={{ color: 'var(--color-error)' }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <p className="text-sm" style={{ color: 'var(--color-text)', lineHeight: '1.7' }}>
          {comment.body}
        </p>
      </div>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Comment"
      >
        <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete this comment? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
