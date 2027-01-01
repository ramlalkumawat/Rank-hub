'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { AuthUserDto } from '@rankhub/types';
import { Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/api-client';
import { useMessages } from '@/stores/ui.store';

export default function StudentDashboardPage() {
  const m = useMessages();
  const meQuery = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => apiRequest<AuthUserDto>('/auth/me'),
  });

  const name = meQuery.data?.data.profile.displayName ?? '';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {m.dashboard.welcome}{name ? `, ${name}` : ''}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{m.dashboard.emptyDesc}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Tests Attempted', value: '0' },
          { label: 'Average Score', value: '—' },
          { label: 'Accuracy', value: '—' },
          { label: 'Study Streak', value: '0 days' },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{kpi.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-8 text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <BookOpen className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">{m.dashboard.emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">{m.dashboard.emptyDesc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/exams">
            <Button>
              {m.dashboard.browseExams}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
