import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Info, X } from 'lucide-react';
import type { AuthUser } from '../types';
import { getInitials } from '../utils/storage';
import { hasErrors, validateAuthInput, type AuthValidationErrors } from '../utils/validation';
import { useModalFocus } from '../utils/useModalFocus';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthValidationErrors>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setErrors({});
    setSubmittedOnce(false);
    setPassword('');
    setShowPassword(false);
  }, [open, initialMode]);

  const dialogRef = useModalFocus(open, onClose);

  if (!open) return null;

  const revalidateIfNeeded = (
    nextMode: 'signin' | 'signup',
    nextFields: { name: string; email: string; password: string },
  ) => {
    if (submittedOnce) {
      setErrors(validateAuthInput(nextMode, nextFields));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedOnce(true);
    const nextErrors = validateAuthInput(mode, { name, email, password });
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    const cleanEmail = email.trim().toLowerCase();
    const derivedName =
      mode === 'signup'
        ? name.trim()
        : cleanEmail
            .split('@')[0]!
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

    // SECURITY: Never store password in localStorage or user profile object.
    const user: AuthUser = {
      id: `demo-${cleanEmail.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'traveler'}`,
      name: derivedName,
      email: cleanEmail,
      joinedYear: new Date().getFullYear(),
      initials: getInitials(derivedName),
    };
    setPassword('');
    onSuccess(user);
    onClose();
  };

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setErrors({});
    setSubmittedOnce(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel--sm" ref={dialogRef} tabIndex={-1}>
        <div className="modal-panel__header">
          <h2 id="auth-modal-title">
            {mode === 'signin' ? 'Sign in to Solstice Stays' : 'Create your account'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form className="modal-panel__body auth-form" onSubmit={handleSubmit} noValidate>
          <div className="demo-notice" role="note">
            <Info size={16} aria-hidden="true" />
            <span>
              <strong>Local demo authentication.</strong> No backend is connected—only your display
              name and email are stored locally to link wishlists and bookings. Passwords are never
              saved.
            </span>
          </div>

          <div className="segmented-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={mode === 'signin' ? 'is-active' : ''}
              onClick={() => switchMode('signin')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={mode === 'signup' ? 'is-active' : ''}
              onClick={() => switchMode('signup')}
            >
              Sign up
            </button>
          </div>

          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  revalidateIfNeeded(mode, { name: e.target.value, email, password });
                }}
                placeholder="e.g., Maya Lin"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'auth-name-error' : undefined}
              />
              {errors.name && (
                <p id="auth-name-error" className="field-error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                revalidateIfNeeded(mode, { name, email: e.target.value, password });
              }}
              placeholder="name@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'auth-email-error' : undefined}
            />
            {errors.email && (
              <p id="auth-email-error" className="field-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <div className="password-input-wrap">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  revalidateIfNeeded(mode, { name, email, password: e.target.value });
                }}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'auth-password-error' : undefined}
              />
              <button
                type="button"
                className="icon-btn icon-btn--xs"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
            {errors.password && (
              <p id="auth-password-error" className="field-error" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary btn--full">
            {mode === 'signin' ? 'Sign in' : 'Create demo account'}
          </button>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              setMode('signup');
              setName('Elena Vance');
              setEmail('elena@solsticestays.demo');
              setPassword('Solstice2026!');
              setErrors({});
            }}
          >
            Fill sample demo credentials
          </button>
        </form>
      </div>
    </div>
  );
};
