'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

function PasswordResetContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams.get('token') || '';

  const [step, setStep] = React.useState<'request' | 'confirm'>(tokenParam ? 'confirm' : 'request');
  const [email, setEmail] = React.useState('');
  const [token, setToken] = React.useState(tokenParam);
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  React.useEffect(() => {
    if (tokenParam) {
      setToken(tokenParam);
      setStep('confirm');
    }
  }, [tokenParam]);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process request.');
        return;
      }

      setSuccessMsg(
        'If an account matches that email address, recovery instructions have been sent.'
      );
      setStep('confirm');
    } catch {
      setError('Network error while requesting password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!token.trim()) {
      setError('Reset token is required. Please check the link from your email.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: token.trim(),
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to reset password. Link may have expired.');
        return;
      }

      setSuccessMsg('Password reset successfully. Redirecting to login in 3 seconds...');
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18] flex flex-col">
      <header className="border-b border-[#2C2621] bg-[#FBF8F1]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-editorial text-2xl font-bold tracking-tight text-[#1E1B18] flex items-center gap-2.5 min-h-[48px]"
          >
            <BookOpen className="w-5 h-5 text-[#1B4332] shrink-0 stroke-[1.75]" aria-hidden="true" />
            <span>ElderCare</span>
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-[#1B4332] hover:underline underline-offset-4 min-h-[48px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md border border-[#2C2621] bg-[#FAF6EC] rounded-[3px] p-6 sm:p-8">
          <div className="border-b border-[#D2C8B4] pb-5 mb-6">
            <h1 className="font-editorial text-3xl font-bold text-[#1E1B18]">
              {step === 'request' ? 'Reset Password' : 'Create New Password'}
            </h1>
            <p className="text-sm sm:text-base text-[#575046] mt-1.5">
              {step === 'request'
                ? 'Enter your email address to request a secure recovery token.'
                : 'Enter the token from your recovery message along with a strong new password.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-[3px] bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#A63A1E]" aria-hidden="true" />
              <span className="text-sm font-semibold">{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-6 p-4 rounded-[3px] bg-[#E7F0EA] border border-[#1B4332] text-[#1B4332] flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="text-sm font-semibold">{successMsg}</span>
            </div>
          )}

          {step === 'request' ? (
            <form onSubmit={handleRequestReset} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                  Account Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[52px] transition-colors"
              >
                {loading ? 'Sending Request...' : 'Send Recovery Token'}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setStep('confirm')}
                  className="text-sm font-semibold text-[#1B4332] hover:underline underline-offset-4"
                >
                  Already have a recovery token? Enter it here
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              <div>
                <label htmlFor="token" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                  Reset Token
                </label>
                <input
                  id="token"
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste the token from email"
                  className="w-full px-4 py-3 font-ledger-mono text-sm text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                />
              </div>

              <div>
                <label htmlFor="newPassword" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 chars, mixed case + symbol/number"
                  className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[52px] transition-colors mt-2"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PasswordResetPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen ledger-paper flex items-center justify-center p-6 text-[#575046] font-editorial text-xl">
          Loading password recovery...
        </div>
      }
    >
      <PasswordResetContent />
    </React.Suspense>
  );
}
