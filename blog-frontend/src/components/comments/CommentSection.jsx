import { Link } from 'react-router-dom';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { MessageCircle } from 'lucide-react';
import { commentsApi } from '../../api/comments';
import { useAuth } from '../../context/AuthContext';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import { getErrorMessage } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function CommentSection({ postId, comments = [] }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: (data) => commentsApi.create(postId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      toast.success('Comment added!');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  return (
    <section id="comments">
      <div className="flex items-center gap-3 mb-8">
        <MessageCircle size={24} style={{ color: 'var(--color-accent)' }} />
        <h2
          className="text-2xl font-bold"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Comments ({comments.length})
        </h2>
      </div>

      {/* Add comment form */}
      {isAuthenticated ? (
        <div className="mb-8">
          <CommentForm
            onSubmit={(data) => addMutation.mutate(data)}
            loading={addMutation.isPending}
          />
        </div>
      ) : (
        <div
          className="mb-8 p-5 rounded-xl text-center text-sm"
          style={{
            backgroundColor: 'var(--color-bg-alt)',
            border: '1px solid var(--color-border)',
          }}
        >
          <Link to="/login" className="font-medium" style={{ color: 'var(--color-accent)' }}>
            Log in
          </Link>{' '}
          to join the conversation.
        </div>
      )}

      {/* Comments list */}
      {comments.length > 0 ? (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} postId={postId} />
          ))}
        </div>
      ) : (
        <p className="text-center py-8" style={{ color: 'var(--color-text-tertiary)' }}>
          No comments yet. Be the first to share your thoughts.
        </p>
      )}
    </section>
  );
}
