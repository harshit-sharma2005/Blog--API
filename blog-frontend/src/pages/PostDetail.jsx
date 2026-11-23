import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Helmet } from 'react-helmet-async';
import {
  Clock, ArrowLeft, Tag as TagIcon, Heart, Bookmark,
  Share2, UserPlus, Check
} from 'lucide-react';
import { postsApi } from '../api/posts';
import { commentsApi } from '../api/comments';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { PostDetailSkeleton } from '../components/ui/Skeleton';
import CommentSection from '../components/comments/CommentSection';
import {
  formatDate, getReadingTime, truncate, stripMarkdown,
  getPostCover, getAuthorName, getPostStats
} from '../utils/helpers';
import toast from 'react-hot-toast';

/**
 * Detailed Article Reader View
 * Features:
 * - max-w-prose / max-w-3xl reading layout
 * - Large typography optimized for readability
 * - High-res cover image banner
 * - Author Bio Card at the end of post
 * - Interactive comments section
 */
export default function PostDetail() {
  const { id } = useParams();
  const [readingProgress, setReadingProgress] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const articleRef = useRef(null);

  const { data: post, isLoading, error } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postsApi.getById(id),
    enabled: !!id,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => commentsApi.getAll(id, 0, 30),
    enabled: !!id,
  });

  // Reading progress scroll tracker
  useEffect(() => {
    const handleScroll = () => {
      if (!articleRef.current) return;
      const { top, height } = articleRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const progress = Math.min(100, Math.max(0, ((windowHeight - top) / height) * 100));
      setReadingProgress(progress);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [post]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (isLoading) return <PostDetailSkeleton />;

  if (error || !post) {
    return (
      <div className="container py-24 text-center">
        <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Article Not Found
        </h2>
        <p className="text-[var(--color-text-secondary)] mb-6">
          The story you are looking for may have been moved or removed.
        </p>
        <Link to="/blog">
          <Button variant="accent" icon={ArrowLeft}>
            Back to Feed
          </Button>
        </Link>
      </div>
    );
  }

  const readTime = getReadingTime(post.body);
  const comments = commentsData?.content || [];
  const coverUrl = getPostCover(post);
  const authorName = getAuthorName(post);
  const stats = getPostStats(post);

  // Filter out cover markdown image from body if duplicate
  let displayBody = post.body;
  if (coverUrl && displayBody.startsWith(`![cover](${coverUrl})`)) {
    displayBody = displayBody.replace(`![cover](${coverUrl})`, '').trim();
  }

  return (
    <>
      <Helmet>
        <title>{post.title} — Inkwell Reader</title>
        <meta name="description" content={truncate(stripMarkdown(post.body), 160)} />
      </Helmet>

      {/* Reading Progress Bar (Sticky Top) */}
      <div
        className="fixed top-[var(--navbar-height)] left-0 h-1 bg-[var(--color-accent)] z-40 transition-all duration-150"
        style={{ width: `${readingProgress}%` }}
      />

      <div className="min-h-screen hero-glow pb-24">
        {/* Navigation back link */}
        <div className="container max-w-4xl pt-8 pb-4">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
          >
            <ArrowLeft size={14} /> Back to all articles
          </Link>
        </div>

        {/* Article Container (max-w-3xl optimized reader layout) */}
        <article ref={articleRef} className="container max-w-3xl">
          
          {/* Header Metadata */}
          <header className="mb-8 space-y-4">
            {/* Category badge */}
            {post.category && (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                {post.category.name || post.category}
              </span>
            )}

            {/* Article Title */}
            <h1
              className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15]"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'var(--color-text)',
              }}
            >
              {post.title}
            </h1>

            {/* Author Meta Row */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-b border-[var(--color-border)] py-3">
              <div className="flex items-center gap-3">
                <Avatar firstName={authorName.split(' ')[0]} lastName={authorName.split(' ')[1] || ''} size="md" />
                <div>
                  <p className="text-sm font-bold text-[var(--color-text)]">
                    {authorName}
                  </p>
                  <p className="text-xs text-[var(--color-text-tertiary)] flex items-center gap-2">
                    <span>{formatDate(post.createdAt)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {readTime} min read
                    </span>
                  </p>
                </div>
              </div>

              {/* Action Buttons: Like, Save, Share */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLiked(!isLiked)}
                  className={`p-2 rounded-full border transition-all ${
                    isLiked
                      ? 'bg-red-50 text-red-500 border-red-200 shadow-xs'
                      : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-alt)]'
                  }`}
                  title="Like article"
                >
                  <Heart size={16} className={isLiked ? 'fill-red-500' : ''} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSaved(!isSaved)}
                  className={`p-2 rounded-full border transition-all ${
                    isSaved
                      ? 'bg-amber-50 text-amber-600 border-amber-200 shadow-xs'
                      : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-alt)]'
                  }`}
                  title="Bookmark article"
                >
                  <Bookmark size={16} className={isSaved ? 'fill-amber-600' : ''} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="p-2 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-alt)] transition-all"
                  title="Share article"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>
          </header>

          {/* High-Resolution Cover Image Banner */}
          <div className="rounded-3xl overflow-hidden mb-12 shadow-lg border border-[var(--color-border)] bg-stone-100 dark:bg-stone-800">
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>

          {/* Article Reading Body (max-w-prose styling with custom typography) */}
          <div className="prose prose-stone dark:prose-invert max-w-none text-base sm:text-lg leading-relaxed space-y-6">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {displayBody}
            </ReactMarkdown>
          </div>

          {/* Tags Section */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-12 pt-6 border-t border-[var(--color-border)]">
              <span className="text-xs font-semibold text-[var(--color-text-tertiary)] flex items-center gap-1">
                <TagIcon size={13} /> Tags:
              </span>
              {post.tags.map((tag) => (
                <Link key={tag.id || tag} to={`/blog?tag=${tag.id || tag}`}>
                  <Badge variant="outline">
                    #{tag.name || tag}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          {/* Author Bio Card matching requirement 4 */}
          <div
            className="my-14 rounded-3xl p-8 border flex flex-col sm:flex-row items-center sm:items-start gap-6 transition-transform hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <Avatar firstName={authorName.split(' ')[0]} lastName={authorName.split(' ')[1] || ''} size="xl" className="flex-shrink-0" />
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                    Written by
                  </span>
                  <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                    {authorName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsFollowing(!isFollowing);
                    toast.success(isFollowing ? 'Unfollowed author' : 'Following author!');
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    isFollowing
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-[var(--color-primary)] text-[var(--color-text-inverse)] hover:opacity-90'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <Check size={13} /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={13} /> Follow Author
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed mb-4">
                Staff writer and contributor at Inkwell exploring residential architecture, modern living technology,
                and sustainable investment strategies.
              </p>

              <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-[var(--color-text-tertiary)] font-medium">
                <span>{stats.views.toLocaleString()} Total Reads</span>
                <span>•</span>
                <span>12 Published Stories</span>
                <span>•</span>
                <Link to="/blog" className="text-[var(--color-accent)] hover:underline">
                  More by {authorName.split(' ')[0]} →
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Comments Section */}
          <div className="pt-6 border-t border-[var(--color-border)]">
            <CommentSection postId={post.id} comments={comments} />
          </div>
        </article>
      </div>

      {/* Sticky Mobile Action Bar (visible only on small screens) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-xl px-6 py-3 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--color-bg-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isLiked
                ? 'bg-red-50 text-red-500 border-red-200'
                : 'border-[var(--color-border)] text-[var(--color-text-secondary)]'
            }`}
          >
            <Heart size={15} className={isLiked ? 'fill-red-500' : ''} />
            {isLiked ? 'Liked' : 'Like'}
          </button>
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isSaved
                ? 'bg-amber-50 text-amber-600 border-amber-200'
                : 'border-[var(--color-border)] text-[var(--color-text-secondary)]'
            }`}
          >
            <Bookmark size={15} className={isSaved ? 'fill-amber-600' : ''} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-all"
        >
          <Share2 size={15} />
          Share
        </button>
      </div>
    </>
  );
}
