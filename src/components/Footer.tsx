// ─────────────────────────────────────────────────────────────────
// CUSTOMISE THIS FILE — replace the placeholder values below:
//   YOUR_NAME  →  your full name
//   YOUR_EMAIL →  your email address
// ─────────────────────────────────────────────────────────────────

const FULL_NAME = "HITESH K";   // ← replace
const EMAIL = "hiteshkgowda56@gmail.com";  // ← replace

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: creator */}
        <div className="text-center sm:text-left">
          <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-0.5">
            Built by
          </p>
          <p className="text-sm font-semibold text-gray-700">{FULL_NAME}</p>
          <a
            href={`mailto:${EMAIL}`}
            className="text-xs text-indigo-500 hover:text-indigo-700 transition"
          >
            {EMAIL}
          </a>
        </div>

        {/* Centre: brand */}
        <p className="text-xs text-gray-400 text-center">
          Invoice Generator &copy; {new Date().getFullYear()} — Free &amp; Open Source
        </p>

        {/* Right: Digital Heroes CTA */}
        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-300 active:scale-95"
        >
          {/* Lightning bolt icon */}
          <svg className="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
          </svg>
          Built for Digital Heroes
        </a>
      </div>
    </footer>
  );
}
