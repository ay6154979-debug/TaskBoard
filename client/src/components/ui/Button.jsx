import React from 'react';
import { Loader2 } from 'lucide-react';
import './Button.css';

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'tb-btn',
        `tb-btn--${variant}`,
        `tb-btn--${size}`,
        fullWidth ? 'tb-btn--full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 className="tb-btn__spinner" size={18} aria-hidden="true" />
      ) : (
        leftIcon && <span className="tb-btn__icon">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="tb-btn__icon">{rightIcon}</span>}
    </button>
  );
}
