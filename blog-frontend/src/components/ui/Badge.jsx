/**
 * Premium badge / chip component for categories and tags.
 * @param {'default'|'accent'|'outline'} variant
 */
export default function Badge({ children, variant = 'default', onClick, className = '' }) {
  const base = `
    inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
    text-xs font-semibold tracking-wide
    transition-all duration-300
  `;

  const variants = {
    default: `
      bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)]
      hover:bg-[var(--color-border-light)] hover:text-[var(--color-text)]
    `,
    accent: `
      bg-[var(--color-accent-subtle)] text-[var(--color-accent)]
      border border-[color-mix(in_srgb,var(--color-accent)_15%,transparent)]
      hover:bg-[var(--color-accent)] hover:text-white hover:border-[var(--color-accent)]
      hover:shadow-md hover:shadow-[var(--color-accent)]/15
    `,
    outline: `
      border border-[var(--color-border)] text-[var(--color-text-tertiary)]
      hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]
      hover:bg-[var(--color-accent-subtle)]
    `,
  };

  const Tag = onClick ? 'button' : 'span';

  return (
    <Tag
      onClick={onClick}
      className={`${base} ${variants[variant]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </Tag>
  );
}
