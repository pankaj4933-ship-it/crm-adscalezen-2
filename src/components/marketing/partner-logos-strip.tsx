'use client';

/**
 * Crisp, zero-noise vector SVG partner & platform logos strip.
 * Transparent background with clean edges that render sharply on any screen.
 */
export function PartnerLogosStrip() {
  return (
    <section
      aria-label="Platform and Partner Ecosystem"
      className="py-5 sm:py-7 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-6 sm:gap-10 lg:gap-14">
        {/* 1. Meta Business Partner */}
        <div className="flex flex-col items-center shrink-0 select-none">
          <div className="flex items-center gap-1.5">
            <svg viewBox="0 0 36 24" className="h-5 w-auto" aria-hidden="true">
              <defs>
                <linearGradient id="metaBlue" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0082FB" />
                  <stop offset="100%" stopColor="#0064E0" />
                </linearGradient>
              </defs>
              <path
                d="M10.4 4C6.3 4 3 8.4 3 13.7c0 3.3 1.7 5.3 4.3 5.3 2.1 0 3.7-1.4 6.2-5.4l2.1-3.4c.5-.8 1-1.5 1.4-2.1.5.7 1.1 1.6 1.8 2.8l2 3.3c2.2 3.6 3.8 4.8 5.9 4.8 2.6 0 4.3-2 4.3-5.3C31 8.4 27.7 4 23.6 4c-2.3 0-4.1 1.2-5.6 3.3C16.5 5.2 14.7 4 12.4 4h-2zm.3 2.8c1.5 0 2.8 1 4.1 2.9l-.9 1.4c-2.2 3.5-3.4 5-5.3 5-1.4 0-2.4-1.1-2.4-2.9 0-3.5 2-6.4 4.5-6.4zm12.6 0c2.5 0 4.5 2.9 4.5 6.4 0 1.8-1 2.9-2.4 2.9-1.8 0-3-1.4-5.1-4.8l-1-1.6c1.2-1.9 2.5-2.9 4-2.9z"
                fill="url(#metaBlue)"
              />
            </svg>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[#1C2B33]">
              Meta
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-600 -mt-0.5 tracking-tight">
            Business Partner
          </span>
        </div>

        {/* 2. Google Ads */}
        <div className="flex flex-col items-center shrink-0 select-none">
          <svg viewBox="0 0 40 36" className="h-7 w-auto" aria-hidden="true">
            <path
              d="M25.5 3.6a4.5 4.5 0 0 0-6.1 1.7L6.7 27.3a4.5 4.5 0 1 0 7.8 4.5L27.2 9.8a4.5 4.5 0 0 0-1.7-6.2z"
              fill="#FBBC04"
            />
            <path
              d="M33.3 27.3 20.6 5.3a4.5 4.5 0 1 0-7.8 4.5l12.7 22a4.5 4.5 0 1 0 7.8-4.5z"
              fill="#4285F4"
            />
            <circle cx="10.6" cy="29.5" r="4.5" fill="#34A853" />
          </svg>
          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-600 mt-0.5 tracking-tight">
            Google Ads
          </span>
        </div>

        {/* 3. YouTube */}
        <div className="flex items-center gap-1.5 shrink-0 select-none">
          <svg viewBox="0 0 36 26" className="h-6 w-auto" aria-hidden="true">
            <rect width="36" height="26" rx="6.5" fill="#FF0000" />
            <polygon points="14.5,8 14.5,18 23.5,13" fill="#FFFFFF" />
          </svg>
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
            YouTube
          </span>
        </div>

        {/* 4. Canva */}
        <div className="flex items-center justify-center shrink-0 select-none">
          <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-gradient-to-tr from-[#00C4CC] via-[#28B4E5] to-[#7D2AE8] flex items-center justify-center shadow-sm">
            <span className="text-white font-serif italic font-bold text-xs sm:text-sm tracking-tight">
              Canva
            </span>
          </div>
        </div>

        {/* 5. LinkedIn */}
        <div className="flex items-center gap-1 shrink-0 select-none">
          <span className="text-base sm:text-lg font-black tracking-tight text-slate-900">
            Linked
          </span>
          <span className="inline-flex items-center justify-center rounded-[4px] bg-[#0A66C2] text-white font-black text-sm sm:text-base px-1.5 py-0.5 leading-none">
            in
          </span>
        </div>
      </div>
    </section>
  );
}
