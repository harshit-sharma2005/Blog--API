/**
 * Skeleton loading placeholder with shimmer animation.
 * Use `className` to control width, height, and border-radius.
 */
export default function Skeleton({ className = '', style = {} }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ ...style }}
      aria-hidden="true"
    />
  );
}

/** Pre-built skeleton for a post card — matches the 16/10 aspect ratio card */
export function PostCardSkeleton() {
  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
      aria-hidden="true"
    >
      {/* Image area — 16/10 aspect ratio */}
      <div style={{ aspectRatio: '16/10' }}>
        <Skeleton className="w-full h-full" style={{ borderRadius: 0 }} />
      </div>
      <div className="p-5 sm:p-6 flex flex-col gap-3">
        {/* Title lines */}
        <Skeleton className="w-full" style={{ height: '22px', borderRadius: '8px' }} />
        <Skeleton className="w-4/5" style={{ height: '22px', borderRadius: '8px' }} />
        {/* Excerpt lines */}
        <Skeleton className="w-full" style={{ height: '14px', borderRadius: '6px' }} />
        <Skeleton className="w-3/4" style={{ height: '14px', borderRadius: '6px' }} />
        {/* Author row */}
        <div className="flex items-center justify-between mt-2 pt-3" style={{ borderTop: '1px solid var(--color-border-light)' }}>
          <div className="flex items-center gap-2.5">
            <Skeleton className="rounded-full flex-shrink-0" style={{ width: '30px', height: '30px' }} />
            <div className="flex flex-col gap-1">
              <Skeleton style={{ width: '80px', height: '12px', borderRadius: '6px' }} />
              <Skeleton style={{ width: '60px', height: '10px', borderRadius: '6px' }} />
            </div>
          </div>
          <Skeleton style={{ width: '36px', height: '14px', borderRadius: '6px' }} />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for the post detail page */
export function PostDetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 flex flex-col gap-6">
      <Skeleton className="w-32" style={{ height: '20px' }} />
      <Skeleton className="w-full" style={{ height: '48px' }} />
      <Skeleton className="w-3/4" style={{ height: '48px' }} />
      <div className="flex items-center gap-3 mt-2">
        <Skeleton className="rounded-full" style={{ width: '40px', height: '40px' }} />
        <div className="flex flex-col gap-1">
          <Skeleton className="w-28" style={{ height: '14px' }} />
          <Skeleton className="w-40" style={{ height: '12px' }} />
        </div>
      </div>
      <Skeleton className="w-full mt-8" style={{ height: '1px' }} />
      {[...Array(8)].map((_, i) => (
        <Skeleton key={`prose-line-${i}`} className="w-full" style={{ height: '18px' }} />
      ))}
    </div>
  );
}
