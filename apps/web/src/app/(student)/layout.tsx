'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, BookOpen, CalendarCheck2, LayoutDashboard, LogOut, Target, Trophy } from 'lucide-react';
import type { AuthUserDto } from '@rankhub/types';
import { LanguageToggle } from '@/components/shared/language-toggle';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/api-client';
import { useMessages } from '@/stores/ui.store';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const m = useMessages();
  const router = useRouter();
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => apiRequest<AuthUserDto>('/auth/me'),
    retry: false,
  });

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      queryClient.clear();
      router.replace('/');
      router.refresh();
    }
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/exams', label: 'Exams', icon: BookOpen },
    { href: '/practice', label: 'Practice', icon: Target },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/daily-targets', label: 'Study Planner', icon: CalendarCheck2 },
    { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5 font-bold text-slate-900">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          <span>{m.brand}</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-brand"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-3">
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            {m.dashboard.logout}
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <Link href="/dashboard" className="font-bold text-brand lg:hidden">{m.brand}</Link>
          <div className="ml-auto flex items-center gap-3">
            <LanguageToggle />
            <span className="text-sm font-medium text-slate-700">
              {meQuery.data?.data.profile.displayName || ''}
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
