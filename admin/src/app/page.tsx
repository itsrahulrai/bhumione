'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTokens } from '@/lib/api';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const tokens = getTokens();
    router.replace(tokens?.accessToken ? '/dashboard' : '/login');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
      Redirecting to BhumiOne CRM...
    </div>
  );
}
