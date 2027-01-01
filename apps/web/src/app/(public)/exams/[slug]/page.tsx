'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Badge, Card } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/api-client';
import { useMessages, useUiStore } from '@/stores/ui.store';

interface ExamDetail {
  id: string;
  slug: string;
  shortName: string;
  nameEn: string;
  nameHi: string | null;
  conductingBody: string | null;
  descriptionEn: string | null;
  descriptionHi: string | null;
  isDemoContent: boolean;
  isVerifiedContent: boolean;
  patterns: Array<{
    id: string;
    sectionNameEn: string;
    sectionNameHi: string | null;
    totalQuestions: number;
    totalMarks: string;
    negativeMarks: string;
  }>;
  tests: Array<{
    id: string;
    slug: string;
    titleEn: string;
    titleHi: string | null;
    type: string;
    totalQuestions: number;
    totalMarks: string;
    durationSeconds: number;
    isDemoContent: boolean;
  }>;
}

export default function ExamDetailPage() {
  const params = useParams<{ slug: string }>();
  const m = useMessages();
  const language = useUiStore((s) => s.language);

  const query = useQuery({
    queryKey: ['exam', params.slug],
    queryFn: () => apiRequest<ExamDetail>(`/exams/${params.slug}`),
  });

  if (query.isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-slate-500">{m.common.loading}</div>;
  }

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Card className="p-6">
          <h1 className="text-xl font-bold text-slate-900">Examination not available</h1>
          <p className="mt-2 text-sm text-slate-600">{m.home.popularExamsEmpty}</p>
          <Link href="/exams" className="mt-4 inline-block"><Button variant="secondary">← Back to Exams</Button></Link>
        </Card>
      </div>
    );
  }

  const exam = query.data.data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="brand">{exam.shortName}</Badge>
        {exam.isDemoContent && <Badge variant="accent">{m.common.demoBadge}</Badge>}
      </div>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">
        {language === 'HI' && exam.nameHi ? exam.nameHi : exam.nameEn}
      </h1>
      {exam.conductingBody && <p className="mt-1 text-sm text-slate-600">{exam.conductingBody}</p>}
      <p className="mt-4 text-sm leading-relaxed text-slate-700">
        {language === 'HI' && exam.descriptionHi ? exam.descriptionHi : exam.descriptionEn}
      </p>

      {exam.patterns.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Exam Pattern</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3 text-right">Questions</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="px-4 py-3 text-right">Negative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {exam.patterns.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {language === 'HI' && p.sectionNameHi ? p.sectionNameHi : p.sectionNameEn}
                    </td>
                    <td className="px-4 py-3 text-right">{p.totalQuestions}</td>
                    <td className="px-4 py-3 text-right">{p.totalMarks}</td>
                    <td className="px-4 py-3 text-right text-danger">-{p.negativeMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900">Available Tests</h2>
        {exam.tests.length === 0 ? (
          <Card className="mt-4 p-6 text-sm text-slate-600">No published tests yet for this examination.</Card>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {exam.tests.map((t) => (
              <Card key={t.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="brand">{t.type}</Badge>
                    {t.isDemoContent && <Badge variant="accent">{m.common.demoBadge}</Badge>}
                  </div>
                  <h3 className="mt-2 font-semibold text-slate-900">
                    {language === 'HI' && t.titleHi ? t.titleHi : t.titleEn}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {t.totalQuestions} Qs • {t.totalMarks} Marks • {Math.round(t.durationSeconds / 60)} min
                  </p>
                </div>
                <Link href={`/test/${t.id}/instructions`} className="mt-4">
                  <Button size="sm" className="w-full">Open Test Instructions</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
