'use client';

import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { LanguageToggle } from '@/components/shared/language-toggle';
import { Button } from '@/components/ui/button';
import { useMessages } from '@/stores/ui.store';

export function PublicHeader() {
  const m = useMessages();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">{m.brand}</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/exams" className="hover:text-brand">{m.nav.exams}</Link>
          <Link href="/mock-tests" className="hover:text-brand">{m.nav.mockTests}</Link>
          <Link href="/practice" className="hover:text-brand">{m.nav.practice}</Link>
          <Link href="/study-material" className="hover:text-brand">{m.nav.resources}</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle />
          <Link href="/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm">{m.nav.login}</Button>
          </Link>
          <Link href="/register">
            <Button variant="primary" size="sm">{m.nav.register}</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
