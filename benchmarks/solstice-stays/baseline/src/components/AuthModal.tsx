import { useEffect, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import type { AuthUser } from '../types';
import {
  getInitials,
  hashDemoPassword,
  loadAccounts,
  saveAccounts,
} from '../utils/storage';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'signup';
  onClose: () => void;
  onAuthenticated: (user: AuthUser, mode: 'signin' | 'signup') => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthModal({
  open,
  initialMode,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    form?: string;
  }>({});

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrors({});
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (mode === 'signup' && trimmedName.length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const accounts = loadAccounts();

    if (mode === 'signup') {
      if (accounts.some((acc) => acc.email.toLowerCase() === trimmedEmail)) {
        setErrors({ form: 'An account with that email already exists locally. Try signing in.' });
        return;
      }
      const newUser: AuthUser = {
        id: `user-${Date.now().toString(36)}`,
        name: trimmedName,
        email: trimmedEmail,
        initials: getInitials(trimmedName),
        createdAt: new Date().toISOString(),
      };
      saveAccounts([
        ...accounts,
        { ...newUser, passwordHash: hashDemoPassword(password) },
      ]);
      setName('');
      setEmail('');
      setPassword('');
      onAuthenticated(newUser, 'signup');
      onClose();
      return;
    }

    const existing = accounts.find((acc) => acc.email.toLowerCase() === trimmedEmail);
    if (!existing) {
      // Friendly local demo UX: tell user to use demo account or sign up
      setErrors({
        form: 'No local account found for that email. Switch to Sign Up or use the demo account below.',
      });
      return;
    }
    if (existing.passwordHash !== hashDemoPassword(password)) {
      setErrors({ password: 'Incorrect password for this local account.' });
      return;
    }

    const sessionUser: AuthUser = {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      initials: existing.initials,
      createdAt: existing.createdAt,
    };
    setPassword('');
    onAuthenticated(sessionUser, 'signin');
    onClose();
  };

  const fillDemoAccount = () => {
    setMode('signin');
    setEmail('clara@solsticestays.example');
    setPassword('solstice123');
    setErrors({});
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
      <div className="modal-panel auth-modal-panel">
        <div className="modal-header">
          <h2 id="auth-modal-title">
            {mode === 'signin' ? 'Sign in to Solstice Stays' : 'Create your demo account'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="demo-auth-notice">
            <ShieldAlert size={16} aria-hidden="true" />
            <span>
              <strong>Demo / local authentication:</strong> accounts, wishlists, and trips are
              stored solely in your browser’s <code>localStorage</code> with no backend.
            </span>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`auth-tab ${mode === 'signin' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('signin');
                setErrors({});
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('signup');
                setErrors({});
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={validateAndSubmit} noValidate className="auth-form">
            {errors.form && (
              <div className="form-error-banner" role="alert">
                {errors.form}
              </div>
            )}

            {mode === 'signup' && (
              <label className="form-field">
                <span>Full name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Mercer"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
              </label>
            )}

            <label className="form-field">
              <span>Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
            </label>

            <label className="form-field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password && <span className="field-error" role="alert">{errors.password}</span>}
            </label>

            <button type="submit" className="btn btn-primary btn-full">
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="demo-quick-fill">
            <button
              type="button"
              className="btn btn-secondary btn-full btn-sm"
              onClick={fillDemoAccount}
            >
              Fill demo credentials (Clara Vance)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
