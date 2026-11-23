import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Premium Input component with flawless icon placement and focus management.
 * Left icons are crisply aligned as prefix elements; text starts at a comfortable 44px offset,
 * completely preventing any text collision or overlap.
 * Password inputs feature a smooth reveal toggle.
 */
const Input = forwardRef(function Input(
  {
    label,
    error,
    icon: Icon,
    className = '',
    id,
    type = 'text',
    onFocus,
    onBlur,
    onChange,
    onInput,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const isControlled = props.value !== undefined;
  const [internalValue, setInternalValue] = useState(props.defaultValue || '');

  const effectiveValue = isControlled ? props.value : internalValue;
  const isFilled = Boolean(effectiveValue && String(effectiveValue).length > 0);

  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    onChange?.(e);
  };

  const handleInput = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    onInput?.(e);
  };

  return (
    <div className={`inkwell-input-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="inkwell-input-label" data-error={!!error || undefined}>
          {label}
        </label>
      )}
      <div className="inkwell-input-wrapper">
        {Icon && (
          <div
            className={`inkwell-input-icon ${isFocused ? 'inkwell-input-icon--focused' : ''} ${
              isFilled ? 'inkwell-input-icon--hidden' : ''
            }`}
            aria-hidden="true"
          >
            <Icon size={18} strokeWidth={1.8} />
          </div>
        )}
        {type === 'textarea' ? (
          <textarea
            ref={ref}
            id={inputId}
            className={`inkwell-input ${Icon ? 'inkwell-input--has-icon' : ''} ${
              isFilled ? 'inkwell-input--filled' : ''
            } ${error ? 'inkwell-input--error' : ''}`}
            style={{ minHeight: '120px', resize: 'vertical' }}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onInput={handleInput}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            id={inputId}
            type={effectiveType}
            className={`inkwell-input ${Icon ? 'inkwell-input--has-icon' : ''} ${
              isFilled ? 'inkwell-input--filled' : ''
            } ${isPassword ? 'inkwell-input--has-trailing' : ''} ${error ? 'inkwell-input--error' : ''}`}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            onInput={handleInput}
            {...props}
          />
        )}
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            className="inkwell-input-toggle"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
        <div className="inkwell-input-highlight" />
      </div>
      {error && (
        <p className="inkwell-input-error">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="5.5" stroke="currentColor" />
            <path d="M6 3.5V6.5M6 8V8.5" stroke="currentColor" strokeLinecap="round" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
