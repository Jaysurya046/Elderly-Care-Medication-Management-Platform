'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Users, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

function InviteAcceptContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [currentUser, setCurrentUser] = React.useState<any>(null);
  const [loadingUser, setLoadingUser] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState('');
  const [errorMessage, setErrorMessage] = React.useState('');
  const [isAccepted, setIsAccepted] = React.useState(false);

  React.useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
        } else {
          setCurrentUser(null);
        }
      } catch {
        setCurrentUser(null);
      } finally {
        setLoadingUser(false);
      }
    }
    checkAuth();
  }, []);

  const handleAccept = async () => {
    if (!token) {
      setErrorMessage('Invitation token is missing from the link.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/invite/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMessage(
          data.error || 'Failed to accept invitation. The invitation may be invalid, expired, or already used.'
        );
        setSubmitting(false);
        return;
      }

      setIsAccepted(true);
      setStatusMessage(
        'Invitation accepted! For safety, your membership is currently pending confirmation by the elder/owner before active access is granted.'
      );
    } catch {
      setErrorMessage('A network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen ledger-paper flex items-center justify-center p-6 text-[#575046] font-editorial text-xl">
        Checking account status...
      </div>
    );
  }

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
            className="px-4 py-2 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] font-semibold text-sm sm:text-base min-h-[48px] inline-flex items-center transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-md border border-[#2C2621] bg-[#FAF6EC] rounded-[3px] p-6 sm:p-8">
          <div className="border-b border-[#D2C8B4] pb-5 mb-6 flex items-start gap-3">
            <Users className="w-6 h-6 text-[#1B4332] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <h1 className="font-editorial text-3xl font-bold text-[#1E1B18]">
                Care Circle Invitation
              </h1>
              <p className="text-sm sm:text-base text-[#575046] mt-1">
                Join the care circle to support medication management and wellness.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-[3px] bg-[#FAF0EC] border border-[#A63A1E] text-[#8E2D14] flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#A63A1E]" aria-hidden="true" />
              <span className="text-sm font-semibold">{errorMessage}</span>
            </div>
          )}

          {isAccepted ? (
            <div className="text-center space-y-5">
              <div className="p-6 rounded-[3px] bg-[#E7F0EA] border border-[#1B4332] text-[#143326]">
                <CheckCircle2 className="w-10 h-10 text-[#1B4332] mx-auto mb-3" aria-hidden="true" />
                <h2 className="font-editorial text-xl font-bold mb-2">Welcome to the Care Circle!</h2>
                <p className="text-sm font-medium leading-relaxed">{statusMessage}</p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold text-base rounded-[4px] min-h-[52px]"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : !currentUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-[3px] bg-[#FAF0DC] border border-[#7D4A10] text-[#3B2106] text-sm">
                Please sign in with the email address that received this invitation to accept it.
              </div>
              <Link
                href={`/login?redirect=${encodeURIComponent(`/invite/accept?token=${token}`)}`}
                className="block w-full text-center py-3.5 px-4 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[48px]"
              >
                Sign In to Accept
              </Link>
              <Link
                href={`/signup?redirect=${encodeURIComponent(`/invite/accept?token=${token}`)}`}
                className="block w-full text-center py-3.5 px-4 rounded-[4px] bg-[#EFE8D7] hover:bg-[#E5DCC7] border border-[#2C2621] text-[#1E1B18] font-semibold text-base min-h-[48px]"
              >
                Create New Account
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-4 rounded-[3px] bg-[#F3EDE0] border border-[#C6BBA5] text-[#575046] text-sm">
                Signed in as: <strong className="text-[#1E1B18]">{currentUser.email}</strong>
              </div>
              <button
                type="button"
                onClick={handleAccept}
                disabled={submitting || !token}
                className="w-full py-3.5 px-5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[52px] transition-colors"
              >
                {submitting ? 'Accepting Invitation...' : 'Accept Invitation'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InviteAcceptPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen ledger-paper flex items-center justify-center p-6 text-[#575046] font-editorial text-xl">
          Loading invitation...
        </div>
      }
    >
      <InviteAcceptContent />
    </React.Suspense>
  );
}
