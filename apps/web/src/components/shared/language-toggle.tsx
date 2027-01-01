'use client';

import { useUiStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils';

export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage } = useUiStore();

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold',
        className,
      )}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLanguage('EN')}
        className={cn(
          'rounded-md px-2.5 py-1 transition-colors',
          language === 'EN' ? 'bg-brand text-white shadow-sm' : 'text-slate-600 hover:text-slate-900',
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('HI')}
        className={cn(
          'rounded-md px-2.5 py-1 transition-colors',
          language === 'HI' ? 'bg-brand text-white shadow-sm' : 'text-slate-600 hover:text-slate-900',
        )}
      >
        हिं
      </button>
    </div>
  );
}
