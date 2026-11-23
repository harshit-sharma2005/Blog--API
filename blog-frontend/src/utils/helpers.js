/**
 * Maps backend error responses to user-friendly messages.
 * The backend uses two error shapes:
 *   1. ApiResponse:       { success: false, message: "..." }
 *   2. ExceptionResponse: { error: "...", status: N, messages: [...], timestamp: "..." }
 */
export function getErrorMessage(error) {
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') return 'Request timed out. Please try again.';
    if (error?.message === 'Network Error') return 'Unable to reach the server. Check your connection.';
    return 'Something went wrong. Please try again.';
  }

  const { data, status } = error.response;

  // Handle validation errors (ExceptionResponse shape)
  if (data?.messages && Array.isArray(data.messages)) {
    return data.messages.join('. ');
  }

  // Handle ApiResponse shape
  if (data?.message) {
    return data.message;
  }

  // Fallback based on status code
  const statusMessages = {
    400: 'Invalid request. Please check your input.',
    401: 'Your session has expired. Please log in again.',
    403: "You don't have permission to perform this action.",
    404: 'The requested resource was not found.',
    409: 'A conflict occurred. The resource may already exist.',
    500: 'Server error. Please try again later.',
  };

  return statusMessages[status] || `Unexpected error (${status}). Please try again.`;
}

/** Estimate reading time from text content */
export function getReadingTime(text) {
  if (!text) return 0;
  const wordsPerMinute = 200;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/** Format a date string or Instant to a readable format */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Format a date to relative time (e.g., "3 days ago") */
export function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

/** Truncate text to a max length, adding ellipsis */
export function truncate(str, maxLen = 160) {
  if (!str || str.length <= maxLen) return str || '';
  return str.slice(0, maxLen).trimEnd() + '…';
}

/** Generate initials from first and last name */
export function getInitials(firstName, lastName) {
  const f = firstName?.[0]?.toUpperCase() || '';
  const l = lastName?.[0]?.toUpperCase() || '';
  return f + l || '?';
}

/** Strip markdown/html from text for excerpts */
export function stripMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/#{1,6}\s/g, '')
    .replace(/[*_~`]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/\n+/g, ' ')
    .trim();
}

/** Curated cover images matching aesthetic of modern blog themes (real estate, tech, architecture, design) */
const CURATED_COVERS = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', // Modern architecture home
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80', // Luxury house estate
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80', // Landscape aerial
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80', // Modern living room
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80', // Minimalist interior
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80', // Cozy house exterior
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80', // Modern glass building
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80', // Contemporary office
];

/** Extract image from markdown body or return a deterministic curated image */
export function getPostCover(post) {
  if (!post) return CURATED_COVERS[0];
  if (post.coverImage) return post.coverImage;

  // Check if markdown contains an image
  const imgMatch = post.body?.match(/!\[.*?\]\((https?:\/\/[^\s)]+)\)/);
  if (imgMatch && imgMatch[1]) {
    return imgMatch[1];
  }

  // Deterministic pick based on post id or title hash
  const seed = (post.id || 0) + (post.title ? post.title.length : 0);
  return CURATED_COVERS[seed % CURATED_COVERS.length];
}

/** Get author display name */
export function getAuthorName(post, defaultUser = null) {
  if (post?.user?.firstName || post?.user?.lastName) {
    return `${post.user.firstName || ''} ${post.user.lastName || ''}`.trim();
  }
  if (post?.user?.username) return post.user.username;
  if (defaultUser?.firstName) {
    return `${defaultUser.firstName} ${defaultUser.lastName || ''}`.trim();
  }
  return 'John Smith';
}

/** Calculate realistic stats (views, likes, comments) */
export function getPostStats(post) {
  const seed = (post?.id || 1) * 31 + (post?.title?.length || 10);
  const views = ((seed * 173) % 4500) + 1200;
  const likes = Math.floor(views * 0.12) + 24;
  const commentsCount = post?.comments?.length || ((seed % 14) + 2);
  return { views, likes, commentsCount };
}

