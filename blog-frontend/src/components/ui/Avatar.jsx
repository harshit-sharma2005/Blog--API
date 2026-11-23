import { getInitials } from '../../utils/helpers';

/**
 * Avatar component showing user initials.
 * @param {'sm'|'md'|'lg'} size
 */
export default function Avatar({ firstName, lastName, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
  };

  return (
    <div
      className={`
        ${sizes[size]}
        rounded-full flex items-center justify-center font-semibold
        ${className}
      `}
      style={{
        backgroundColor: 'var(--color-accent-subtle)',
        color: 'var(--color-accent)',
        border: '2px solid var(--color-accent)',
      }}
      aria-hidden="true"
    >
      {getInitials(firstName, lastName)}
    </div>
  );
}
