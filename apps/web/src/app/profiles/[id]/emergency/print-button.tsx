'use client';

import * as React from 'react';
import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== 'undefined') {
          window.print();
        }
      }}
      className="px-6 py-3 rounded-[4px] bg-[#1B4332] hover:bg-[#143326] text-[#FBF8F1] border border-[#0F291E] font-semibold text-base sm:text-lg min-h-[48px] flex items-center gap-2 transition-colors"
    >
      <Printer className="w-5 h-5" aria-hidden="true" />
      <span>Print Card</span>
    </button>
  );
}
