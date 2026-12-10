export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" className="fill-primary" />
      <path
        d="M32 12c-12 0-21 8.500-21 19.500S19.500 52 30 52c3 0 4.500-2 4.500-4 0-2.500-2-3.500-2-5.500 0-2 1.500-3.500 4-3.500h5C48 39 53 34.500 53 28c0-9-9.500-16-21-16z"
        fill="#fff"
      />
      <circle cx="22" cy="30" r="4" fill="#ef4444" />
      <circle cx="29" cy="21" r="4" fill="#facc15" />
      <circle cx="40" cy="22" r="4" fill="#22c55e" />
      <circle cx="45" cy="30" r="3.500" fill="#3b82f6" />
    </svg>
  );
}
