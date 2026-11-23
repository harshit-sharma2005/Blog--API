import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Premium Button component with gradient hover, glow effects, and micro-interactions.
 *
 * @param {'primary'|'secondary'|'ghost'|'danger'|'accent'} variant
 * @param {'sm'|'md'|'lg'} size
 */
const Button = forwardRef(function Button(
  { children, variant = 'primary', size = 'md', loading = false, disabled = false, className = '', icon: Icon, ...props },
  ref
) {
  const base = `
    inline-flex items-center justify-center gap-2
    font-semibold rounded-xl transition-all duration-300 ease-out
    focus-visible:outline-2 focus-visible:outline-offset-2
    disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none
    active:scale-[0.96]
    relative overflow-hidden
  `;

  const variants = {
    primary: `
      bg-[var(--color-primary)] text-[var(--color-text-inverse)]
      hover:bg-[var(--color-primary-hover)] hover:shadow-lg
      focus-visible:outline-[var(--color-primary)]
    `,
    secondary: `
      bg-[var(--color-bg-elevated)] text-[var(--color-text)]
      border border-[var(--color-border)]
      hover:border-[var(--color-text-tertiary)] hover:shadow-md
      focus-visible:outline-[var(--color-border)]
    `,
    ghost: `
      bg-transparent text-[var(--color-text-secondary)]
      hover:bg-[var(--color-bg-alt)] hover:text-[var(--color-text)]
      focus-visible:outline-[var(--color-border)]
    `,
    danger: `
      bg-[var(--color-error)] text-white
      hover:brightness-110 hover:shadow-lg hover:shadow-[var(--color-error)]/20
      focus-visible:outline-[var(--color-error)]
    `,
    accent: `
      bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-hover)] text-white
      hover:shadow-lg hover:shadow-[var(--color-accent)]/25 hover:brightness-110
      focus-visible:outline-[var(--color-accent)]
    `,
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-sm tracking-wide',
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 size={size === 'sm' ? 14 : 18} className="animate-spin" />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : 17} strokeWidth={2.2} />
      ) : null}
      {children}
    </button>
  );
});

export default Button;
