import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-white shadow-sm">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19l1-4.2A7.5 7.5 0 1 1 20 11.5Z" />
          <path d="m12 8 1.1 2.2 2.4.3-1.7 1.7.4 2.4L12 13.5 9.8 14.6l.4-2.4-1.7-1.7 2.4-.3L12 8Z" />
        </svg>
      </span>
      <span className={compact ? "sr-only" : "leading-tight"}>
        <span className="block text-sm font-semibold text-slate-900">
          TapReview
        </span>
        <span className="block text-[11px] text-slate-500">
          Tap, Share, Improve.
        </span>
      </span>
    </Link>
  );
}
