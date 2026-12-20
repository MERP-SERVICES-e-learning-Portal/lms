import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Sun, Moon, Monitor, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/store/authStore';
import { ThemeMode, useTheme } from '@/store/themeStore';
import { authApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ApiError } from '@/lib/http';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    setMode(order[(order.indexOf(mode) + 1) % order.length]);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetLoading(true);
    try {
      await authApi.forgotPassword(resetEmail.trim());
      setResetSent(true);
    } catch (err) {
      setResetError(err instanceof ApiError ? err.message : 'Unable to send reset link. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-app">
      {/* Layer 1: Left HD Learning Photography & Minimal Editorial Overlay */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 overflow-hidden bg-[#1A0A16] text-white">
        <img
          src="/brand/learning-hero.jpg"
          alt="MERP Academy learning environment"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0A16]/90 via-[#24101F]/55 to-[#671355]/35" />

        <div className="relative z-10 flex items-center gap-3">
          <img src="/brand/merp-logo.svg" alt="MERP Academy" className="h-8 w-auto drop-shadow-md" />
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/35 backdrop-blur-md border border-white/15 tracking-wide uppercase">
            Student Portal
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-3">
          <h1 className="text-display-lg font-display leading-tight text-balance">
            Mastery built through{' '}
            <span className="font-serif italic text-[#FFCCF4] font-normal">real-world</span> engineering.
          </h1>
          <p className="text-body-lg text-white/80">
            Your courses, interactive sandboxes, and live cohorts—all in one place.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-caption text-white/65">
          <span>© {new Date().getFullYear()} MERP Academy</span>
          <span>Quality-first engineering education</span>
        </div>
      </div>

      {/* Layer 2: Right Elevated Sign-In Surface */}
      <div className="relative lg:col-span-5 flex items-center justify-center p-6 sm:p-12 bg-canvas">
        <div className="absolute top-5 right-5">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Theme: ${mode}`}
            title={`Theme: ${mode} (click to switch)`}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-subtle border border-line text-caption text-fg-secondary hover:text-fg hover:border-line-strong transition-colors capitalize"
          >
            {mode === 'system' ? (
              <Monitor className="w-3.5 h-3.5" />
            ) : mode === 'dark' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
            <span>{mode}</span>
          </button>
        </div>

        <div className="w-full max-w-md space-y-8 animate-fade-up">
          <div className="space-y-2">
            <div className="lg:hidden mb-4">
              <img src="/brand/merp-logo.svg" alt="MERP Academy" className="h-8 w-auto" />
            </div>
            <h2 className="text-h1 font-display text-fg">Sign in to your portal</h2>
            <p className="text-body-md text-fg-secondary">
              Enter your student credentials to continue learning.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-lg bg-tint-danger border border-fg-danger/25 text-body-md text-fg-danger">
                {error}
              </div>
            )}

            <Input
              label="Student Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@merpacademy.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-label-md text-fg">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSent(false);
                    setResetError(null);
                    setForgotOpen(true);
                  }}
                  className="text-caption text-fg-brand hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  leftIcon={<Lock className="w-4 h-4" />}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-tertiary hover:text-fg transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Learning Portal
            </Button>
          </form>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        description="Enter your student email and we'll send you a secure reset link."
      >
        {resetSent ? (
          <div className="space-y-4 text-center py-2">
            <div className="w-11 h-11 rounded-full bg-tint-success text-fg-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-title-md text-fg">Check your inbox</p>
              <p className="text-body-md text-fg-secondary">
                If an account exists for <span className="font-medium text-fg">{resetEmail}</span>, a password reset link has been sent.
              </p>
            </div>
            <Button className="w-full" onClick={() => setForgotOpen(false)}>
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            {resetError && (
              <div className="p-3 rounded-md bg-tint-danger border border-fg-danger/25 text-body-md text-fg-danger">
                {resetError}
              </div>
            )}
            <Input
              label="Student Email"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="student@merpacademy.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={resetLoading}>
                Send Reset Link
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
