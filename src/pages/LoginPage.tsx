import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '@/store/authStore';
import { ThemeMode, useTheme } from '@/store/themeStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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
          <div className="px-3 py-1.5 rounded-lg bg-white/95 shadow-sm flex items-center">
            <img src="/brand/merp-logo.svg" alt="MERP Academy" className="h-6 w-auto" />
          </div>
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

            <div className="relative">
              <Input
                label="Password"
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
                className="absolute right-3 top-[34px] text-fg-tertiary hover:text-fg transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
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
    </div>
  );
};
