'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, BookOpen, Shield, FileCheck2 } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [dateOfBirth, setDateOfBirth] = React.useState('1950-01-01');
  const [bloodType, setBloodType] = React.useState('O+');
  const [timezone, setTimezone] = React.useState('Asia/Kolkata');
  const [consentGiven, setConsentGiven] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!consentGiven) {
      setError('You must review and agree to the privacy and health consent notice.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          dateOfBirth,
          timezone,
          bloodType,
          consentGiven: true,
          consentVersion: 'v1.0',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        setError(data.error || 'Account creation failed. Please check your entries.');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18] flex flex-col">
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
            href="/login"
            className="px-4 py-2 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] font-semibold text-sm sm:text-base min-h-[48px] inline-flex items-center transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
          {/* Left Context Sheet */}
          <div className="lg:col-span-5 lg:pr-9 lg:border-r lg:border-dashed lg:border-[#7B7062] space-y-6">
            <div className="space-y-3">
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1E1B18]">
                Create Your Account
              </h1>
              <p className="text-base sm:text-lg text-[#3D3730] leading-relaxed">
                Start your household care ledger and invite trusted family members under your explicit
                consent rules.
              </p>
            </div>

            <div className="border-t border-[#D2C8B4] pt-5 space-y-4 text-sm text-[#575046]">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-[#1E1B18]">DPDP &amp; GDPR Consent First:</strong> You
                  remain the sovereign owner of your Care Profile and can export or delete records at
                  any time.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-[#1E1B18]">Immediate Emergency Folio:</strong> An
                  8-character wallet card code is prepared automatically for clinic and emergency
                  reference.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Sheet */}
          <div className="lg:col-span-7 lg:pl-9">
            <div className="border border-[#2C2621] bg-[#FAF6EC] rounded-[3px] p-6 sm:p-8">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="name" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ashok Kumar"
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    />
                    {fieldErrors.name && (
                      <p className="text-xs font-semibold text-[#A63A1E] mt-1">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ashok@example.com"
                      autoComplete="email"
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    />
                    {fieldErrors.email && (
                      <p className="text-xs font-semibold text-[#A63A1E] mt-1">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="password" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Password
                    </label>
                    <input
                      id="password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 chars, mixed case + number/symbol"
                      autoComplete="new-password"
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    />
                    {fieldErrors.password && (
                      <p className="text-xs font-semibold text-[#A63A1E] mt-1">{fieldErrors.password}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="dob" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Date of Birth <span className="text-[#575046] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="dob"
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    />
                  </div>

                  <div>
                    <label htmlFor="bloodType" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Blood Type <span className="text-[#575046] font-normal">(Optional)</span>
                    </label>
                    <select
                      id="bloodType"
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    >
                      <option value="">Select...</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="timezone" className="block text-sm font-semibold text-[#1E1B18] mb-1.5">
                      Your Local Timezone
                    </label>
                    <select
                      id="timezone"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-4 py-3 text-base text-[#1E1B18] bg-[#FBF8F1] border border-[#8C806E] rounded-[3px] focus:border-[#1B4332] focus:outline-none min-h-[48px]"
                    >
                      <option value="Asia/Kolkata">India (Asia/Kolkata)</option>
                      <option value="America/New_York">Eastern Time (America/New_York)</option>
                      <option value="America/Chicago">Central Time (America/Chicago)</option>
                      <option value="America/Los_Angeles">Pacific Time (America/Los_Angeles)</option>
                      <option value="Europe/London">London (Europe/London)</option>
                      <option value="UTC">UTC (Universal Time)</option>
                    </select>
                  </div>
                </div>

                {/* Health Data Privacy Consent Notice */}
                <div className="p-4 rounded-[3px] bg-[#F3EDE0] border border-[#C6BBA5]">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      id="consent"
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-1 w-5 h-5 accent-[#1B4332] rounded-[2px] border-[#8C806E] shrink-0"
                    />
                    <span className="text-sm text-[#1E1B18] leading-snug">
                      I acknowledge the <strong>Health Data Privacy Notice</strong>. I consent to the
                      collection of my medication and health schedule strictly to provide care
                      coordination tools and emergency reference, subject to immediate revocation at
                      any time.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-6 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[52px] transition-colors"
                >
                  {loading ? 'Creating Profile...' : 'Create Care Profile'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#D2C8B4] text-center text-sm text-[#575046]">
                Already have an account?{' '}
                <Link href="/login" className="text-[#1B4332] font-semibold hover:underline underline-offset-4">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
