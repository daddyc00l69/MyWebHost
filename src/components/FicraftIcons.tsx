import type { FrameworkType } from '../types';

export function FicraftMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MyWebHost"
    >
      <path
        d="M14 2.5L25.5 23.5H17.8L14 16.2L10.2 23.5H2.5L14 2.5Z"
        fill="currentColor"
      />
      <path
        d="M14 9.2L16.4 13.8H11.6L14 9.2Z"
        className="fill-[var(--fc-bg-pure)]"
      />
    </svg>
  );
}

export function FrameworkBadge({ type }: { type: FrameworkType }) {
  switch (type) {
    case 'mywebhost':
      return (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fc-text)] text-[var(--fc-bg-pure)] shrink-0">
          <FicraftMark className="w-4 h-4" />
        </div>
      );
    case 'nextjs':
      return (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-[var(--fc-text)] shrink-0 font-semibold text-xs">
          N
        </div>
      );
    case 'vite':
      return (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-[var(--fc-text)] shrink-0 font-semibold text-xs">
          V
        </div>
      );
    case 'edge':
      return (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-[var(--fc-text-secondary)] shrink-0">
          <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="4" y="4" width="12" height="12" rx="3" />
            <circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" />
          </svg>
        </div>
      );
    case 'docs':
      return (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-[var(--fc-text-secondary)] shrink-0">
          <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M10 3.5L16.5 15.5H3.5L10 3.5Z" />
          </svg>
        </div>
      );
  }
}

export function ProgressRing({
  percent,
  size = 18,
  strokeWidth = 2.2,
  showCheck = false,
  color = 'var(--fc-text)',
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  showCheck?: boolean;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--fc-border-strong)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      {showCheck && (
        <svg
          viewBox="0 0 12 12"
          className="absolute w-2.5 h-2.5 text-[var(--fc-text-secondary)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M3 6.2L5.1 8.3L9 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}
