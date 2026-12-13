import { Laptop, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../types';

export function ThemeSegmentedControl({
  theme,
  onChange,
  compact = false,
}: {
  theme: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  compact?: boolean;
}) {
  const options: { id: ThemeMode; label: string; icon: typeof Laptop }[] = [
    { id: 'system', label: 'System theme', icon: Laptop },
    { id: 'light', label: 'Light theme', icon: Sun },
    { id: 'dark', label: 'Dark theme', icon: Moon },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className={`inline-flex items-center rounded-full border border-[var(--fc-border-strong)] bg-[var(--fc-surface-subtle)] ${
        compact ? 'p-0.5 gap-0.5' : 'p-1 gap-0.5'
      }`}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => onChange(opt.id)}
            className={`rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center ${
              compact ? 'w-6 h-6' : 'w-7 h-7'
            } ${
              active
                ? 'bg-[var(--fc-surface-solid)] text-[var(--fc-text)] shadow-sm ring-1 ring-[var(--fc-border-strong)]'
                : 'text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}
    </div>
  );
}
