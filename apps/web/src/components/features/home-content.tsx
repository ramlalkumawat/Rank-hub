'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BarChart3, CheckCircle2, Globe2, Search, ShieldCheck, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Card, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { useMessages, useUiStore } from '@/stores/ui.store';

interface CategoryItem {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string | null;
  _count: { examinations: number };
}

interface ExamListResponse {
  items: Array<{
    id: string;
    slug: string;
    shortName: string;
    nameEn: string;
    nameHi: string | null;
    conductingBody: string | null;
    isDemoContent: boolean;
    category: { slug: string; nameEn: string; nameHi: string | null };
    _count: { tests: number };
  }>;
}

export function HomeContent() {
  const m = useMessages();
  const language = useUiStore((s) => s.language);
  const router = useRouter();
  const [query, setQuery] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['exam-categories'],
    queryFn: () => apiRequest<CategoryItem[]>('/exam-categories'),
  });

  const popularExamsQuery = useQuery({
    queryKey: ['popular-exams'],
    queryFn: () => apiRequest<ExamListResponse>('/exams?popular=true&limit=8'),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/exams?q=${encodeURIComponent(trimmed)}` : '/exams');
  };

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="brand" className="mb-5 px-3 py-1">
              {m.hero.badge}
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              {m.hero.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              {m.hero.subtitle}
            </p>

            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={m.hero.searchPlaceholder}
                  className="h-11 pl-10"
                  aria-label="Search examinations"
                />
              </div>
              <Button type="submit" size="lg">
                {m.hero.searchCta}
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/exams">
                <Button variant="secondary" size="md">
                  {m.hero.primaryCta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="accent" size="md">
                  {m.hero.secondaryCta}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Exam Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-slate-900">{m.home.categoriesTitle}</h2>
          <Link href="/exams" className="text-sm font-semibold text-brand hover:underline">
            {m.hero.primaryCta} →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categoriesQuery.isLoading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
            ))}
          {categoriesQuery.data?.data.map((cat) => (
            <Link key={cat.id} href={`/exams?category=${cat.slug}`}>
              <Card className="p-4 transition-shadow hover:shadow-md">
                <p className="font-semibold text-slate-900">
                  {language === 'HI' && cat.nameHi ? cat.nameHi : cat.nameEn}
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  {cat._count.examinations} exams
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Exams */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-slate-900">{m.home.popularExamsTitle}</h2>

          {popularExamsQuery.isError && (
            <Card className="mt-6 border-amber-200 bg-accent-soft p-6 text-sm text-amber-900">
              {m.home.popularExamsEmpty}
            </Card>
          )}

          {!popularExamsQuery.isError && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popularExamsQuery.isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-36 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
                ))}
              {popularExamsQuery.data?.data.items.map((exam) => (
                <Link key={exam.id} href={`/exams/${exam.slug}`}>
                  <Card className="flex h-full flex-col justify-between p-5 transition-shadow hover:shadow-md">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="brand">{exam.shortName}</Badge>
                        {exam.isDemoContent && <Badge variant="accent">{m.common.demoBadge}</Badge>}
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-slate-900">
                        {language === 'HI' && exam.nameHi ? exam.nameHi : exam.nameEn}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">{exam.conductingBody}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-medium text-brand">
                      <span className="tabular-nums">{exam._count.tests} tests</span>
                      <span>{m.common.viewDetails} →</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Core Platform Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-semibold text-slate-900">{m.home.featuresTitle}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <Timer className="h-7 w-7 text-brand" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{m.home.features.cbtTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.home.features.cbtDesc}</p>
          </Card>
          <Card className="p-6">
            <Globe2 className="h-7 w-7 text-accent" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{m.home.features.bilingualTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.home.features.bilingualDesc}</p>
          </Card>
          <Card className="p-6">
            <BarChart3 className="h-7 w-7 text-success" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{m.home.features.analyticsTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.home.features.analyticsDesc}</p>
          </Card>
        </div>

        <Card className="mt-12 flex flex-col items-start justify-between gap-6 border-brand/20 bg-brand-soft p-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-brand">
              <ShieldCheck className="h-5 w-5" />
              <span>{m.home.freeBannerTitle}</span>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-slate-700">{m.home.freeBannerDesc}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> Server-authoritative scoring</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> Zero answer-key exposure</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-success" /> Real-data rankings only</span>
            </div>
          </div>
          <Link href="/register">
            <Button size="lg">{m.nav.register}</Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
