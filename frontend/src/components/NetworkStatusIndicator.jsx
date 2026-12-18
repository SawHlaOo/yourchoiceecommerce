import { useEffect, useState } from 'react';
import { Spinner } from './ui';

export default function NetworkStatusIndicator() {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [requests, setRequests] = useState(() => new Map());
  const [delayStage, setDelayStage] = useState(0);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleRequest = (event) => {
      const { id, phase } = event.detail || {};
      if (id === undefined) return;
      if (phase === 'start') setDelayStage(0);
      setRequests((current) => {
        const next = new Map(current);
        if (phase === 'start') next.set(id, Date.now());
        else next.delete(id);
        return next;
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('digitalshop:network-request', handleRequest);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('digitalshop:network-request', handleRequest);
    };
  }, []);

  useEffect(() => {
    if (!requests.size) return undefined;

    const startedAt = Math.min(...requests.values());
    const updateStage = () => setDelayStage(Date.now() - startedAt >= 3000 ? 2 : Date.now() - startedAt >= 1000 ? 1 : 0);
    const waitTimer = window.setTimeout(updateStage, Math.max(0, startedAt + 1000 - Date.now()));
    const slowTimer = window.setTimeout(updateStage, Math.max(0, startedAt + 3000 - Date.now()));
    return () => {
      window.clearTimeout(waitTimer);
      window.clearTimeout(slowTimer);
    };
  }, [requests]);

  if (!online) {
    return <div className="fixed bottom-4 left-4 z-[90] rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-950 shadow-lg dark:bg-amber-950 dark:text-amber-100" role="status">No internet connection. Check your network.</div>;
  }

  if (!requests.size) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[90] pointer-events-none">
      <div className="h-0.5 w-full overflow-hidden bg-blue-100 dark:bg-blue-950"><div className="h-full w-1/3 animate-[loading-bar_1.2s_ease-in-out_infinite] bg-blue-600" /></div>
      {delayStage > 0 ? <div className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-lg dark:bg-slate-900/95 dark:text-slate-200"><Spinner className="h-3.5 w-3.5" />{delayStage > 1 ? 'This is taking longer than expected. Please wait.' : 'Please wait...'}</div> : null}
    </div>
  );
}
