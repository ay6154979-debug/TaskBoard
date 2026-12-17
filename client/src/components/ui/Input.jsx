import React, { useId } from 'react';
import './Input.css';

export function Input({
  label,
  type = 'text',
  error,
  hint,
  leftIcon = null,
  rightElement = null,
  id: providedId,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;

  return (
    <div className={`tb-field ${error ? 'tb-field--error' : ''} ${className}`}>
      {label && (
        <label className="tb-field__label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="tb-field__control">
        {leftIcon && (
          <span className="tb-field__left-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          type={type}
          className={[
            'tb-field__input',
            leftIcon ? 'tb-field__input--with-left' : '',
            rightElement ? 'tb-field__input--with-right' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {rightElement && <div className="tb-field__right">{rightElement}</div>}
      </div>
      {error ? (
        <p id={errorId} className="tb-field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="tb-field__hint">{hint}</p>
      )}
    </div>
  );
}
