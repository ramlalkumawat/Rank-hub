'use client';

import { Providers } from '@/components/shared/providers';

export function ClientRoot({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}
