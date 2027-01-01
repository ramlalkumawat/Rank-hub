'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@rankhub/validation';
import { Button } from '@/components/ui/button';
import { Card, Input } from '@/components/ui/primitives';
import { apiRequest, ApiError } from '@/lib/api-client';
import { sanitizeNextPath } from '@/lib/utils';
import { useMessages } from '@/stores/ui.store';

function LoginFormInner() {
  const m = useMessages();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      router.replace(sanitizeNextPath(searchParams.get('next'), '/dashboard'));
      router.refresh();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to sign in right now.');
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Card className="p-8">
        <Link href="/" className="text-sm font-bold text-brand">← RankHub</Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{m.auth.loginTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{m.auth.loginSubtitle}</p>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-danger-soft px-3 py-2 text-sm text-red-800">
              {serverError}
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">{m.auth.email}</label>
            <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-danger">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">{m.auth.password}</label>
            <Input id="password" type="password" autoComplete="current-password" {...form.register('password')} />
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-danger">{form.formState.errors.password.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? m.common.loading : m.auth.signIn}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {m.auth.noAccount}{' '}
          <Link href="/register" className="font-semibold text-brand hover:underline">{m.nav.register}</Link>
        </p>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
