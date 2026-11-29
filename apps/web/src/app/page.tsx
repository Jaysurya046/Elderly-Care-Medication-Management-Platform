import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { LandingFolioLedger } from '@/components/landing-folio-ledger';

export default function LandingPage() {
  return (
    <div className="min-h-screen ledger-paper text-[#1E1B18] flex flex-col">
      {/* Top Nameplate Strip */}
      <header className="border-b border-[#2C2621] bg-[#FBF8F1]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-editorial text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E1B18] flex items-center gap-2.5 min-h-[48px]"
          >
            <BookOpen className="w-6 h-6 text-[#1B4332] shrink-0 stroke-[1.75]" aria-hidden="true" />
            <span>ElderCare</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-base font-medium text-[#1E1B18]">
            <Link
              href="/senior"
              className="hover:text-[#1B4332] hover:underline underline-offset-4 py-2 px-1 flex items-center"
            >
              Daily Medicines
            </Link>
            <Link
              href="/dashboard"
              className="hover:text-[#1B4332] hover:underline underline-offset-4 py-2 px-1 flex items-center"
            >
              Care Circle
            </Link>
            <a
              href="#emergency-format"
              className="hover:text-[#1B4332] hover:underline underline-offset-4 py-2 px-1 flex items-center"
            >
              Emergency Sheet
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] font-semibold text-base min-h-[48px] inline-flex items-center justify-center transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Open Two-Column Household Folio */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
          {/* Left Page of Folio */}
          <div className="lg:col-span-6 lg:pr-10 lg:border-r lg:border-dashed lg:border-[#7B7062] space-y-6">
            <h1 className="font-editorial text-4xl sm:text-5xl font-bold leading-[1.12] text-[#1E1B18]">
              Daily medicines, kept in clear order for elders and their circle
            </h1>

            <p className="text-lg sm:text-[19px] leading-relaxed text-[#3D3730] max-w-xl">
              A calm daily record for older adults to track morning, afternoon, and evening doses
              independently, while trusted family stay informed through clear, revocable consent.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="px-6 py-3.5 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold text-base min-h-[48px] inline-flex items-center justify-center transition-colors"
              >
                Begin Profile Setup
              </Link>
              <Link
                href="/login"
                className="px-6 py-3.5 rounded-[4px] border border-[#2C2621] bg-[#FBF8F1] hover:bg-[#EFE8D7] text-[#1E1B18] font-semibold text-base min-h-[48px] inline-flex items-center justify-center transition-colors"
              >
                Sign In with Quick PIN
              </Link>
            </div>

            <div className="pt-2">
              <Link
                href="/senior"
                className="inline-flex items-center gap-2 text-base font-semibold text-[#1B4332] hover:text-[#143326] hover:underline underline-offset-4 min-h-[48px]"
              >
                <span>Open Senior Check-in Screen</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Page of Folio: Live Interactive Ledger Sheet */}
          <div className="lg:col-span-6 lg:pl-10 space-y-3">
            <LandingFolioLedger />
            <p className="text-sm text-[#575046] leading-relaxed">
              Click <strong className="text-[#1E1B18]">Mark Taken</strong> above to preview the one-tap daily
              confirmation used inside Senior Mode. Offline actions queue locally and reconcile automatically when connected.
            </p>
          </div>
        </div>

        {/* Horizontal Folio Dividing Rule */}
        <hr className="my-12 border-0 border-t border-[#2C2621]" />

        {/* Two-Column Quiet Index Below */}
        <section
          id="emergency-format"
          aria-label="Household privacy and emergency record overview"
          className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0"
        >
          <div className="md:pr-10 md:border-r md:border-[#D2C8B4] space-y-3">
            <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">
              Revocable Care-Circle Permissions
            </h2>
            <p className="text-base text-[#3D3730] leading-relaxed">
              The older adult owns their care profile. Every caregiver invitation specifies exact
              scopes, private appointments and notes stay hidden per member, and access can be revoked
              immediately at any moment.
            </p>
            <div className="pt-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-base font-semibold text-[#1B4332] hover:underline underline-offset-4 min-h-[48px]"
              >
                <span>Review Care Circle Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="md:pl-10 space-y-3">
            <h2 className="font-editorial text-2xl font-bold text-[#1E1B18]">
              Printable Wallet &amp; Bedside Emergency Cards
            </h2>
            <p className="text-base text-[#3D3730] leading-relaxed">
              Keep a concise, printer-ready medical record listing critical allergies, blood type,
              chronic conditions, active medicines, and family phone numbers accessible via a revocable
              8-character code such as{' '}
              <span className="font-ledger-mono font-semibold text-[#1E1B18] whitespace-nowrap">
                EC-8492-KX
              </span>.
            </p>
            <div className="pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 text-base font-semibold text-[#1B4332] hover:underline underline-offset-4 min-h-[48px]"
              >
                <span>Set up an emergency card profile</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Ledger Line */}
      <footer className="border-t border-[#D2C8B4] bg-[#F5F0E4] py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm text-[#575046]">
          <p className="font-medium text-[#1E1B18]">
            ElderCare — Household Medication &amp; Care Coordination Ledger
          </p>
          <p>
            Software supports daily routine adherence and does not replace medical advice or diagnosis.
          </p>
        </div>
      </footer>
    </div>
  );
}
