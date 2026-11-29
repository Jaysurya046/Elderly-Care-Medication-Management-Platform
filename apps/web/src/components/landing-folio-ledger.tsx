'use client';

import * as React from 'react';
import { Check } from 'lucide-react';

export function LandingFolioLedger() {
  const [eveningTaken, setEveningTaken] = React.useState(false);

  return (
    <div
      className="border border-[#2C2621] bg-[#FAF6EC] rounded-[3px]"
      aria-label="Sample household medication ledger"
    >
      {/* Folio Ledger Header */}
      <div className="px-4 py-3 border-b border-[#2C2621] bg-[#F3EDE0] flex flex-wrap items-center justify-between gap-2">
        <span className="font-ledger-mono text-xs font-semibold tracking-wider uppercase text-[#1E1B18]">
          ASHOK KUMAR — MORNING &amp; EVENING LEDGER
        </span>
        <span className="font-ledger-mono text-xs text-[#575046]">
          Sample ledger preview
        </span>
      </div>

      {/* Ruled Entry Rows */}
      <div className="divide-y divide-[#D2C8B4]">
        {/* Row 1: Morning */}
        <div className="grid grid-cols-[76px_1fr_auto] items-center">
          <div className="px-4 py-4 border-r border-[#D2C8B4] font-ledger-mono text-sm font-semibold text-[#1E1B18] h-full flex items-center">
            08:00
          </div>
          <div className="px-4 py-4 text-sm sm:text-base text-[#1E1B18]">
            <span className="font-semibold">Amlodipine 5mg</span>
            <span className="text-[#575046]"> — Taken 08:12</span>
          </div>
          <div className="px-4 py-4 flex items-center justify-end">
            <span
              className="inline-flex items-center gap-1 font-ledger-mono text-xs font-semibold text-[#1B4332]"
              aria-label="Taken"
            >
              <Check className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              <span>Logged</span>
            </span>
          </div>
        </div>

        {/* Row 2: Evening Interactive */}
        <div className="grid grid-cols-[76px_1fr_auto] items-center bg-[#FBF8F1]">
          <div className="px-4 py-4 border-r border-[#D2C8B4] font-ledger-mono text-sm font-semibold text-[#1E1B18] h-full flex items-center">
            20:00
          </div>
          <div className="px-4 py-4 text-sm sm:text-base text-[#1E1B18]">
            <span className="font-semibold">Metformin 500mg</span>
            <span className="text-[#575046]">
              {eveningTaken ? ' — Taken just now' : ' — Due Now (with food)'}
            </span>
          </div>
          <div className="px-3 py-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setEveningTaken((prev) => !prev)}
              aria-pressed={eveningTaken}
              className={
                eveningTaken
                  ? 'px-3.5 py-2 rounded-[3px] border border-[#1B4332] bg-[#E7F0EA] text-[#1B4332] text-sm font-semibold hover:bg-[#DCE9DF] transition-colors min-h-[48px]'
                  : 'px-3.5 py-2 rounded-[3px] border border-[#143326] bg-[#1B4332] text-[#FBF8F1] text-sm font-semibold hover:bg-[#143326] transition-colors min-h-[48px]'
              }
            >
              {eveningTaken ? 'Taken ✓ · Undo' : 'Mark Taken'}
            </button>
          </div>
        </div>

        {/* Row 3: Refill Stock Warning */}
        <div className="grid grid-cols-[76px_1fr] items-center">
          <div className="px-4 py-3.5 border-r border-[#D2C8B4] font-ledger-mono text-xs uppercase text-[#575046] h-full flex items-center">
            Stock
          </div>
          <div className="px-4 py-3.5 text-sm font-medium text-[#A63A1E]">
            Stock: 4 tablets remaining — refill notice queued for Care Circle
          </div>
        </div>

        {/* Row 4: Consent Scope */}
        <div className="grid grid-cols-[76px_1fr] items-center">
          <div className="px-4 py-3.5 border-r border-[#D2C8B4] font-ledger-mono text-xs uppercase text-[#575046] h-full flex items-center">
            Privacy
          </div>
          <div className="px-4 py-3.5 text-sm text-[#575046]">
            Private notes stay hidden · Family receives consent-approved check-in updates
          </div>
        </div>
      </div>
    </div>
  );
}
