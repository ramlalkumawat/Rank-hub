'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@rankhub/validation';
import { Button } from '@/components/ui/button';
import { Card, Input } from '@/components/ui/primitives';
import { apiRequest, ApiError } from '@/lib/api-client';
import { useMessages } from '@/stores/ui.store';

export default function RegisterPage() {
  const m = useMessages();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', preferredLanguage: 'EN' },
  });

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to create account right now.');
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Card className="p-8">
        <Link href="/" className="text-sm font-bold text-brand">← RankHub</Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">{m.auth.registerTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{m.auth.registerSubtitle}</p>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-danger-soft px-3 py-2 text-sm text-red-800">
              {serverError}
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="fullName">{m.auth.fullName}</label>
            <Input id="fullName" autoComplete="name" {...form.register('fullName')} />
            {form.formState.errors.fullName && (
              <p className="mt-1 text-xs text-danger">{form.formState.errors.fullName.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">{m.auth.email}</label>
            <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-danger">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">{m.auth.password}</label>
            <Input id="password" type="password" autoComplete="new-password" {...form.register('password')} />
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-danger">{form.formState.errors.password.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="preferredLanguage">{m.auth.language}</label>
            <select
              id="preferredLanguage"
              className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              {...form.register('preferredLanguage')}
            >
              <option value="EN">English</option>
              <option value="HI">हिंदी (Hindi)</option>
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? m.common.loading : m.auth.createAccount}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {m.auth.haveAccount}{' '}
          <Link href="/login" className="font-semibold text-brand hover:underline">{m.nav.login}</Link>
        </p>
      </Card>
    </div>
  );
}
