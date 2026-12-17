import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { DEMO_USERS, loginUser } from '../../services/authService';
import './LoginForm.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({ onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleEmailChange(e) {
    setEmail(e.target.value);
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: '' }));
    }
    if (serverError) setServerError('');
  }

  function handlePasswordChange(e) {
    setPassword(e.target.value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
    if (serverError) setServerError('');
  }

  function fillDemoCredentials(userIndex = 0) {
    const demo = DEMO_USERS[userIndex];
    setEmail(demo.email);
    setPassword(demo.password);
    setFieldErrors({});
    setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const session = await loginUser({ email, password, rememberMe });
      onSuccess?.(session);
    } catch (err) {
      setServerError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-card">
      <div className="login-card__header">
        <h2>Welcome back</h2>
        <p>Sign in to manage your boards, columns, and team tasks.</p>
      </div>

      {serverError && (
        <div className="login-alert" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Work email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="alex@taskboard.dev"
          value={email}
          onChange={handleEmailChange}
          error={fieldErrors.email}
          leftIcon={<Mail size={17} />}
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={handlePasswordChange}
          error={fieldErrors.password}
          leftIcon={<Lock size={17} />}
          rightElement={
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
        />

        <div className="login-form__options">
          <label className="remember-check">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Keep me signed in</span>
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={isSubmitting}
          rightIcon={<ArrowRight size={17} />}
        >
          {isSubmitting ? 'Signing in...' : 'Sign in to TaskBoard'}
        </Button>
      </form>

      <div className="demo-box">
        <div className="demo-box__label">
          <Sparkles size={14} aria-hidden="true" />
          <span>Quick demo preview</span>
        </div>
        <div className="demo-box__actions">
          {DEMO_USERS.map((user, idx) => (
            <button
              key={user.email}
              type="button"
              className="demo-chip"
              onClick={() => fillDemoCredentials(idx)}
            >
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="login-card__footer">
        New to TaskBoard?{' '}
        <Link to="/register" className="text-link">
          Create an account
        </Link>
      </p>
    </div>
  );
}
