import { useState, useEffect, useMemo, useCallback } from 'react';
import type { HandwerkerEintrag } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [handwerkerEintrag, setHandwerkerEintrag] = useState<HandwerkerEintrag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [handwerkerEintragData] = await Promise.all([
        LivingAppsService.getHandwerkerEintrag(),
      ]);
      setHandwerkerEintrag(handwerkerEintragData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [handwerkerEintragData] = await Promise.all([
          LivingAppsService.getHandwerkerEintrag(),
        ]);
        setHandwerkerEintrag(handwerkerEintragData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  return { handwerkerEintrag, setHandwerkerEintrag, loading, error, fetchAll };
}