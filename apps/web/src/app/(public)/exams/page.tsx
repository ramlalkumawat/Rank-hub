'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Badge, Card, Input } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/api-client';
import { useMessages, useUiStore } from '@/stores/ui.store';

interface ExamItem {
  id: string;
  slug: string;
  shortName: string;
  nameEn: string;
  nameHi: string | null;
  conductingBody: string | null;
  isDemoContent: boolean;
  category: { slug: string; nameEn: string; nameHi: string | null };
  _count: { tests: number };
}

function ExamsDirectoryInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const m = useMessages();
  const language = useUiStore((s) => s.language);
  const category = searchParams.get('category') ?? '';
  const q = searchParams.get('q') ?? '';

  const qs = new URLSearchParams();
  if (category) qs.set('category', category);
  if (q) qs.set('q', q);

  const examsQuery = useQuery({
    queryKey: ['exams', category, q],
    queryFn: () => apiRequest<{ items: ExamItem[] }>(`/exams?${qs.toString()}`),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nextQ = String(formData.get('q') ?? '').trim();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (nextQ) params.set('q', nextQ);
    router.push(`/exams${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{m.nav.exams}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse competitive examinations across SSC, Banking, Railway, UPSC, State PSC, Teaching, Defence, and GATE.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input name="q" defaultValue={q} placeholder={m.hero.searchPlaceholder} className="w-64 pl-9" />
          </div>
          <Button type="submit" variant="primary">{m.hero.searchCta}</Button>
        </form>
      </div>

      {examsQuery.isLoading && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
          ))}
        </div>
      )}

      {examsQuery.isError && (
        <Card className="mt-8 border-amber-200 bg-accent-soft p-6 text-sm text-amber-900">
          {m.home.popularExamsEmpty}
        </Card>
      )}

      {!examsQuery.isLoading && !examsQuery.isError && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {examsQuery.data?.data.items.map((exam) => (
            <Link key={exam.id} href={`/exams/${exam.slug}`}>
              <Card className="flex h-full flex-col justify-between p-5 transition-shadow hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="brand">{exam.shortName}</Badge>
                    {exam.isDemoContent && <Badge variant="accent">{m.common.demoBadge}</Badge>}
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-slate-900">
                    {language === 'HI' && exam.nameHi ? exam.nameHi : exam.nameEn}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{exam.conductingBody}</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-brand">
                  <span>{language === 'HI' && exam.category.nameHi ? exam.category.nameHi : exam.category.nameEn}</span>
                  <span className="tabular-nums">{exam._count.tests} tests →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExamsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading exams...</div>}>
      <ExamsDirectoryInner />
    </Suspense>
  );
}
