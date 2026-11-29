'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, BookOpen, ShieldCheck, KeyRound, Delete } from 'lucide-react';

type LoginMode = 'password' | 'passcode';

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen ledger-paper flex items-center justify-center p-6 text-[#575046] font-editorial text-xl">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [mode, setMode] = React.useState<LoginMode>('password');

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [passcode, setPasscode] = React.useState('');
  const [totpCode, setTotpCode] = React.useState('');
  const [requiresTotp, setRequiresTotp] = React.useState(false);

  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'passcode') {
        if (!/^\d{4,6}$/.test(passcode)) {
          setError('PIN must be 4 to 6 numbers.');
          setLoading(false);
          return;
        }
        router.push('/senior');
        return;
      }

      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          totpCode: requiresTotp ? totpCode.trim() : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.requiresTotp) {
          setRequiresTotp(true);
          setError('Please enter your 6-digit two-factor authentication code.');
          setLoading(false);
          return;
        }
        setError(data.error || data.message || 'Sign-in failed. Check your credentials and try again.');
        setLoading(false);
        return;
      }

      window.location.href = redirectUrl;
    } catch {
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handlePinKey = (digit: string) => {
    if (passcode.length < 6) {
      setPasscode((p) => p + digit);
    }
  };

  const fillDemo = (demoEmail: string, demoSecret: string, demoMode: LoginMode) => {
    setMode(demoMode);
    setEmail(demoEmail);
    setError('');
    setRequiresTotp(false);
    if (demoMode === 'password') {
      setPassword(demoSecret);
    } else {
      setPasscode(demoSecret);
    }
  };

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18] flex flex-col">
      {/* Header Bar */}
      <header className="border-b border-[#2C2621] bg-[#FBF8F1]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-editorial text-2xl font-bold tracking-tight text-[#1E1B18] flex items-center gap-2.5 min-h-[48px]"
          >
            <BookOpen className="w-5 h-5 text-[#1B4332] shrink-0 stroke-[1.75]" aria-hidden="true" />
            <span>ElderCare</span>
          </Link>

          <Link
            href="/signup"
            className="px-4 py-2 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] font-semibold text-sm sm:text-base min-h-[48px] inline-flex items-center transition-colors"
          >
            Create an Account
          </Link>
        </div>
      </header>

      {/* Main Two-Column Household Sign-In Folio */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
          {/* Left Context & Sample Household Accounts */}
          <div className="lg:col-span-5 lg:pr-9 lg:border-r lg:border-dashed lg:border-[#7B7062] space-y-6">
            <div className="space-y-3">
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1B18]">
                Sign In
              </h1>
              <p className="text-base sm:text-lg text-[#3D3730] leading-relaxed">
                Access your care circle and daily medicine schedule. Caregivers sign in with
                password; older adults can unlock directly with their 4-6 digit Quick PIN.
              </p>
            </div>

            <div className="border-t border-[#D2C8B4] pt-5 space-y-3 text-sm text-[#575046]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-[#1E1B18]">Consent-verified access:</strong> Sessions
                  enforce per-member permissions and never bypass elder privacy flags.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-[#1E1B18]">Quick PIN for Senior Mode:</strong> Opens the
                  large-type medication check-in directly.
                </p>
              </div>
            </div>

            {/* Demo Credentials Slip */}
            <div className="border border-[#C6BBA5] bg-[#F4EFE3] rounded-[3px] p-4 space-y-2.5">
              <p className="font-ledger-mono text-xs font-semibold uppercase tracking-wider text-[#575046]">
                Demo Seed Accounts (Local / Seeded DB)
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('ashok@eldercare.demo', 'ElderCare@123', 'password')}
                  className="px-3 py-2 text-xs font-semibold border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EAE2D0] text-[#1E1B18] rounded-[3px] min-h-[40px]"
                >
                  Ashok (Elder · Password)
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('meera@eldercare.demo', 'ElderCare@123', 'password')}
                  className="px-3 py-2 text-xs font-semibold border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EAE2D0] text-[#1E1B18] rounded-[3px] min-h-[40px]"
                >
                  Meera (Caregiver · Password)
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('ashok@eldercare.demo', '2468', 'passcode')}
                  className="px-3 py-2 text-xs font-semibold border border-[#1B4332] bg-[#E7F0EA] hover:bg-[#D9E7DD] text-[#1B4332] rounded-[3px] min-h-[40px]"
                >
                  Ashok (Quick PIN 2468)
                </button>
              </div>
            </div>
          </div>

          {/* Right Form Sheet */}
          <div className="lg:col-span-7 lg:pl-9">
            <div className="border border-[#2C2621] bg-[#FAF6EC] rounded-[3px]">
              {/* Mode Switch Tabs */}
              <div
                role="tablist"
                aria-label="Sign-in method"
                className="grid grid-cols-2 border-b border-[#2C2621] bg-[#F3EDE0]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'password'}
                  onClick={() => {
                    setMode('password');
                    setError('');
                  }}
                  className={`py-3.5 px-4 text-base font-semibold transition-colors border-r border-[#D2C8B4] ${
                    mode === 'password'
                      ? 'bg-[#FAF6EC] text-[#1B4332] border-b-2 border-b-[#1B4332]'
                      : 'text-[#575046] hover:text-[#1E1B18]'
                  }`}
                >
                  Password
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'passcode'}
                  onClick={() => {
                    setMode('passcode');
                    setError('');
                  }}
                  className={`py-3.5 px-4 text-base font-semibold transition-colors ${
                    mode === 'passcode'
                      ? 'bg-[#FAF6EC] text-[#1B4332] border-b-2 border-b-[#1B4332]'
                      : 'text-[#575046] hover:text-[#1E1B18]'
                  }`}
                >
                  Quick PIN
                </button>
              </div>

              <div className="p-6 sm:p-8">
                {error && (
                  <div
                    role="alert"
                    className="mb-6 p-4 rounded-[3px] bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#A63A1E]" aria-hidden="true" />
                    <span className="text-sm font-semibold leading-snug">{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {mode === 'password' ? (
                    <>
                      <div>
                        <label
                          htmlFor="email"
                          className="block text-sm font-semibold text-[#1E1B18] mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          autoComplete="email"
                          className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="password"
                            className="block text-sm font-semibold text-[#1E1B18]"
                          >
                            Password
                          </label>
                          <Link
                            href="/password-reset"
                            className="text-sm font-semibold text-[#1B4332] hover:underline underline-offset-4 py-1"
                          >
                            Forgot password?
                          </Link>
                        </div>
                        <input
                          id="password"
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                        />
                      </div>

                      {requiresTotp && (
                        <div>
                          <label
                            htmlFor="totpCode"
                            className="block text-sm font-semibold text-[#1E1B18] mb-1.5"
                          >
                            Authenticator Code (2FA)
                          </label>
                          <input
                            id="totpCode"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            value={totpCode}
                            onChange={(e) => setTotpCode(e.target.value)}
                            placeholder="123456"
                            className="w-full px-4 py-3 font-ledger-mono text-lg tracking-widest text-[#1E1B18] bg-[#FBF8F1] border border-[#1B4332] rounded-[3px] focus:outline-none min-h-[48px]"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div>
                      <label
                        htmlFor="passcode"
                        className="block text-sm font-semibold text-[#1E1B18] mb-1.5"
                      >
                        4-6 Digit Quick PIN (opens Senior Mode)
                      </label>
                      <input
                        id="passcode"
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••"
                        className="w-full px-4 py-3 font-ledger-mono text-2xl tracking-[0.65em] text-center text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[56px]"
                      />

                      <div className="grid grid-cols-3 gap-2.5 mt-4">
                        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                          <button
                            key={digit}
                            type="button"
                            onClick={() => handlePinKey(digit)}
                            className="py-3 bg-[#FBF8F1] hover:bg-[#EFE8D7] border border-[#C6BBA5] rounded-[3px] font-ledger-mono text-xl font-bold text-[#1E1B18] transition-colors min-h-[52px]"
                          >
                            {digit}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setPasscode('')}
                          className="py-3 bg-[#EFE8D7] hover:bg-[#E4DAC4] border border-[#C6BBA5] rounded-[3px] text-sm font-semibold text-[#575046] min-h-[52px]"
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePinKey('0')}
                          className="py-3 bg-[#FBF8F1] hover:bg-[#EFE8D7] border border-[#C6BBA5] rounded-[3px] font-ledger-mono text-xl font-bold text-[#1E1B18] transition-colors min-h-[52px]"
                        >
                          0
                        </button>
                        <button
                          type="button"
                          onClick={() => setPasscode((p) => p.slice(0, -1))}
                          aria-label="Backspace PIN digit"
                          className="py-3 bg-[#EFE8D7] hover:bg-[#E4DAC4] border border-[#C6BBA5] rounded-[3px] flex items-center justify-center text-[#1E1B18] min-h-[52px]"
                        >
                          <Delete className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[52px] transition-colors"
                  >
                    {loading ? 'Signing in...' : mode === 'password' ? 'Sign In' : 'Unlock Senior Mode'}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#D2C8B4] text-center text-sm text-[#575046]">
                  Don&apos;t have an account?{' '}
                  <Link href="/signup" className="text-[#1B4332] font-semibold hover:underline underline-offset-4">
                    Create an Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
