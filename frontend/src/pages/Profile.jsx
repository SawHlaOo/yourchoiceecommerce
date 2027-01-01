import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { Button, Card, EmptyState, ErrorState, Icon, SkeletonLoader } from '../components/ui';
import { TELEGRAM_GROUP_URL } from '../utils/telegram';

export default function Profile() {
  const { data: user, isLoading, error, refetch } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await authApi.verify();
      return response.user ?? response;
    },
  });
  if (isLoading) return <div className="mx-auto max-w-2xl py-8"><Card className="p-6 sm:p-9"><div className="flex items-center gap-5"><div className="h-24 w-24 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-700" /><div className="flex-1"><SkeletonLoader lines={3} /></div></div></Card></div>;
  if (error) return <div className="mx-auto max-w-2xl py-8"><ErrorState message={error.message || 'Unable to load profile.'} onRetry={() => refetch()} /></div>;
  if (!user) return <div className="mx-auto max-w-2xl py-8"><EmptyState title="Profile unavailable">We couldn’t find your account information.</EmptyState></div>;
  return <div className="mx-auto max-w-2xl py-4 sm:py-8">
    <Card className="p-6 sm:p-9"><div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-blue-600 text-3xl font-bold text-white shadow-lg shadow-blue-600/20"><Icon name="user" size={34} /></div>
      <div><h1 className="text-3xl font-bold">{user?.name || 'Your profile'}</h1><p className="text-slate-500">@{user?.username}</p><p className="mt-1">{user?.role || 'USER'}</p></div>
    </div></Card>
    <Card className="mt-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-lg font-bold">Join our Telegram group</h2><p className="mt-1 text-sm text-slate-500">Use the invite whenever you’re ready. Membership is not tracked.</p></div>
      <Button as="a" href={TELEGRAM_GROUP_URL} target="_blank" rel="noopener noreferrer" variant="telegram" className="shrink-0">Join Telegram group</Button>
    </Card>
  </div>;
}
