import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, HeartPulse, Lock, Mail, X } from 'lucide-react';
import api from '../api/client';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, rememberMe });
      showToast('Welcome back to MediTask!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetEmail.trim()) {
      setResetError('Please enter your account email.');
      return;
    }

    setResetLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: resetEmail.trim() });
      setDemoCodeHint(data.demoResetCode || '');
      if (data.demoResetCode) {
        setResetCode(data.demoResetCode);
      }
      setResetStep(2);
      showToast('Reset code generated!', 'info');
    } catch (err) {
      setResetError(err.response?.data?.message || 'Could not generate reset code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetCode.trim() || newPassword.length < 6) {
      setResetError('Enter the 6-digit code and a new password (at least 6 characters).');
      return;
    }

    setResetLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email: resetEmail.trim(),
        code: resetCode.trim(),
        newPassword,
      });
      showToast('Password reset successfully! Sign in with your new password.');
      setEmail(resetEmail.trim());
      setPassword('');
      setForgotOpen(false);
      setResetStep(1);
      setResetCode('');
      setNewPassword('');
      setDemoCodeHint('');
    } catch (err) {
      setResetError(err.response?.data?.message || 'Reset failed. Check your code and try again.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen mt-app-bg flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#8B1221]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-[#24060B]/90 blur-3xl" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        <div className="hidden lg:flex lg:col-span-6 flex-col gap-6 pr-6">
          <Logo />
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8B1221]/60 bg-[#8B1221]/20 px-3.5 py-1 text-xs font-semibold text-rose-100">
              <HeartPulse className="h-3.5 w-3.5 text-[#E6495E]" />
              Healthcare Care &amp; Task OS
            </span>
            <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
              Coordinate Every{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4D64] to-[#E6495E]">
                Care Milestone
              </span>
            </h1>
            <p className="text-neutral-300 text-base leading-relaxed">
              Stay on top of daily medications, doctor appointments, preventive health checkups, and
              personal wellness in a refined crimson glassmorphism workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="glass-card rounded-2xl p-4">
              <p className="text-2xl font-bold text-[#E6495E]">24/7</p>
              <p className="text-xs text-neutral-300 mt-1">
                Medication adherence &amp; appointment tracking
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-2xl font-bold text-white">360°</p>
              <p className="text-xs text-neutral-300 mt-1">
                Checkups, Wellness Vitals &amp; Care Analytics
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-[#8B1221]/50 shadow-crimson-sm">
            <div className="lg:hidden mb-6">
              <Logo />
            </div>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
              <p className="text-sm text-neutral-400 mt-1">
                Sign in to access your MediTask healthcare portal
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-[#E6495E]/55 bg-[#8B1221]/25 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E6495E]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@meditask.io"
                    className="mt-input pl-10"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#E6495E]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-input pl-10 pr-11"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-neutral-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#8B1221] bg-[#0B080A] accent-[#8B1221]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetStep(1);
                    setResetError('');
                    setForgotOpen(true);
                  }}
                  className="font-medium text-[#E6495E] hover:text-rose-200 transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="crimson-btn w-full rounded-xl py-3 text-sm flex items-center justify-center gap-2 mt-2"
              >
                <span>{submitting ? 'Signing in...' : 'Login'}</span>
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-white/10 space-y-3">
              <p className="text-center text-sm text-neutral-400">
                New to MediTask?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-[#E6495E] hover:text-rose-200 transition-colors"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 border border-[#8B1221]/55 shadow-crimson-md">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">Reset Your Password</h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-lg p-1 text-neutral-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resetError && (
              <div className="mt-4 rounded-xl border border-[#E6495E]/50 bg-[#8B1221]/25 px-3.5 py-2.5 text-xs text-rose-100">
                {resetError}
              </div>
            )}

            {resetStep === 1 ? (
              <form onSubmit={handleRequestReset} className="mt-4 space-y-4">
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Enter your MediTask account email to receive a 6-digit password reset code.
                </p>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    Account Email
                  </label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="alex@meditask.io"
                    className="mt-input"
                    required
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="crimson-outline-btn rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="crimson-btn rounded-xl px-5 py-2 text-xs"
                  >
                    {resetLoading ? 'Generating...' : 'Send Reset Code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="mt-4 space-y-4">
                {demoCodeHint && (
                  <div className="rounded-xl border border-[#E6495E]/45 bg-[#8B1221]/25 px-3.5 py-2.5 text-xs text-rose-100">
                    Local verification code:{' '}
                    <strong className="text-white">{demoCodeHint}</strong>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    6-Digit Reset Code
                  </label>
                  <input
                    type="text"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="mt-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-input"
                    minLength={6}
                    required
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    className="crimson-outline-btn rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="crimson-btn rounded-xl px-5 py-2 text-xs"
                  >
                    {resetLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
