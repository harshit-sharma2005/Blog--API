import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowUpRight, Heart, Bookmark } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { truncate, stripMarkdown, getPostCover, getAuthorName, getReadingTime } from '../../utils/helpers';

/**
 * Inkwell Article Card — matching reference design:
 * class: article-card glass-card rounded-2xl p-5 space-y-4 flex flex-col justify-between
 */
export default function PostCard({ post }) {
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const excerpt = truncate(stripMarkdown(post.body), 120);
  const readTime = getReadingTime(post.body);
  const coverUrl = getPostCover(post);
  const authorName = getAuthorName(post);
  const categoryName = post.category?.name || (typeof post.category === 'string' ? post.category : 'General');

  return (
    <article className="article-card glass-card rounded-2xl p-5 space-y-4 flex flex-col justify-between group relative overflow-hidden transition-all duration-300 hover:-translate-y-1">
      <div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl mb-4 bg-gray-900">
          <Link to={`/post/${post.id}`} className="block w-full h-full">
            {!imgLoaded && (
              <div className="absolute inset-0 bg-gray-800 animate-pulse rounded-xl" />
            )}
            <img
              src={coverUrl}
              alt={post.title}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full object-cover rounded-xl transition duration-500 group-hover:scale-105 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80';
                setImgLoaded(true);
              }}
            />
          </Link>

          {/* Quick action buttons */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition duration-200">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setIsLiked(!isLiked);
              }}
              className="w-7 h-7 rounded-full bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-gray-300 hover:text-red-400 transition"
              aria-label="Like post"
            >
              <Heart size={12} className={isLiked ? 'fill-red-500 text-red-500' : ''} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setIsSaved(!isSaved);
              }}
              className="w-7 h-7 rounded-full bg-slate-950/80 backdrop-blur-md flex items-center justify-center text-gray-300 hover:text-amber-400 transition"
              aria-label="Save post"
            >
              <Bookmark size={12} className={isSaved ? 'fill-amber-400 text-amber-400' : ''} />
            </button>
          </div>
        </div>

        {/* Category tag */}
        <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
          {categoryName}
        </span>

        {/* Title */}
        <Link to={`/post/${post.id}`}>
          <h4 className="text-lg font-serif font-bold text-white mt-1 group-hover:text-amber-400 transition line-clamp-2">
            {post.title}
          </h4>
        </Link>

        {/* Excerpt */}
        <p className="text-sm text-gray-400 mt-2 line-clamp-2 leading-relaxed">
          {excerpt}
        </p>
      </div>

      {/* Author and read time metadata */}
      <div className="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-gray-800">
        <div className="flex items-center gap-2">
          <Avatar firstName={authorName.split(' ')[0]} lastName={authorName.split(' ')[1] || ''} size="xs" />
          <span className="font-medium text-gray-300">{authorName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <Clock size={11} /> {readTime} min read
          </span>
          <Link
            to={`/post/${post.id}`}
            className="text-gray-400 hover:text-amber-400 transition"
            aria-label="Read article"
          >
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
