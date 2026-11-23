import { useState } from 'react';
import { Send } from 'lucide-react';
import Button from '../ui/Button';

export default function CommentForm({ onSubmit, loading = false, initialValue = '' }) {
  const [body, setBody] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (body.trim().length < 10) return;
    onSubmit({ body: body.trim() });
    setBody('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write your thoughts... (min 10 characters)"
        rows={3}
        className="w-full rounded-lg px-4 py-3 text-sm border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20 focus:border-[var(--color-accent)] placeholder:text-[var(--color-text-tertiary)]"
        style={{
          backgroundColor: 'var(--color-bg-elevated)',
          color: 'var(--color-text)',
          borderColor: 'var(--color-border)',
          resize: 'vertical',
          minHeight: '80px',
        }}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: body.length < 10 ? 'var(--color-text-tertiary)' : 'var(--color-success)' }}>
          {body.length}/10 min characters
        </span>
        <Button
          type="submit"
          variant="accent"
          size="sm"
          loading={loading}
          disabled={body.trim().length < 10}
          icon={Send}
        >
          Post Comment
        </Button>
      </div>
    </form>
  );
}
