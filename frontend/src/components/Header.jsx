import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { productApi } from '../api/productApi';
import { useApp } from '../appContext';
import { useToast } from './toastContext';
import { Button, Icon, Spinner } from './ui';

export default function Header() {
  const { mode, setMode, setOpenDrawer, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const wishlist = useQuery({ queryKey: ['wishlist'], queryFn: productApi.listWishlist, enabled: Boolean(user), select: (response) => response?.data ?? [] });
  const isAdmin = user?.role === 'ADMIN';
  useEffect(() => {
    if (wishlist.error) toast(wishlist.error.message || 'Unable to load your wishlist.', { type: 'error' });
  }, [toast, wishlist.error]);
  const openWishlist = () => {
    if (user) {
      navigate('/wishlist');
    } else {
      navigate('/wishlist-access');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex min-h-[4rem] max-w-7xl items-center gap-1 px-3 sm:min-h-[4.5rem] sm:gap-2 sm:px-6 lg:px-8">
        <button type="button" aria-label="Open navigation" className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 active:scale-90 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => setOpenDrawer(true)}><Icon name="menu" /></button>
        <button type="button" onClick={() => navigate('/', { state: { resetHome: true } })} className="mr-auto rounded-xl px-2 py-1 text-left text-base font-black tracking-[-.04em] text-stone-900 transition hover:bg-stone-100 dark:text-white dark:hover:bg-slate-800 sm:text-lg">YOUR<span className="ml-1 text-amber-600 dark:text-amber-400">CHOICE</span></button>
        <nav className="hidden items-center gap-1 sm:flex">
          <Button variant="ghost" className="!min-h-9 !rounded-lg !px-3 !shadow-none !hover:translate-y-0 !hover:shadow-none" onClick={() => navigate('/hairstyles')}>Hairstyles</Button>
          {user ? <Button variant="ghost" className="!min-h-9 !rounded-lg !px-3 !shadow-none !hover:translate-y-0 !hover:shadow-none" onClick={() => navigate(`/profile/${user.id}`)}>Profile</Button> : <><Button variant="ghost" onClick={() => navigate('/login')}>Sign in</Button><Button variant="ghost" onClick={() => navigate('/register')}>Sign up</Button></>}
          {isAdmin && location.pathname !== '/admin' ? <Button variant="ghost" className="!min-h-9 !rounded-lg !px-3 !shadow-none !hover:translate-y-0 !hover:shadow-none" onClick={() => navigate('/admin')}>Admin</Button> : null}
          <Button variant="ghost" className="!min-h-9 !rounded-lg !px-3 !shadow-none !hover:translate-y-0 !hover:shadow-none" onClick={openWishlist}><Icon name="heart" size={17} />Saved{user && wishlist.isLoading ? <Spinner label="Loading saved count" className="h-3.5 w-3.5" /> : user && wishlist.data?.length ? ` (${wishlist.data.length})` : ''}</Button>
        </nav>
        <nav className="flex items-center gap-0.5 sm:hidden" aria-label="Quick navigation">
          <button type="button" aria-label="Browse hairstyles" className="rounded-lg px-2 py-2 text-xs font-bold text-slate-600 dark:text-slate-300" onClick={() => navigate('/hairstyles')}>Styles</button>
          <button type="button" aria-label={user ? 'Open profile' : 'Open login'} className="rounded-lg p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 active:scale-90 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => navigate(user ? `/profile/${user.id}` : '/login')}><Icon name="user" size={18} /></button>
          {isAdmin ? <button type="button" aria-label="Open admin dashboard" className="rounded-lg p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 active:scale-90 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => navigate('/admin')}><Icon name="shield" size={18} /></button> : null}
          <button type="button" aria-label="Open saved items" aria-busy={user && wishlist.isLoading || undefined} className="relative rounded-lg p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 active:scale-90 dark:text-slate-300 dark:hover:bg-slate-800" onClick={openWishlist}><Icon name="heart" size={18} />{user && wishlist.isLoading ? <span className="absolute right-0.5 top-0.5"><Spinner label="Loading saved count" className="h-3 w-3" /></span> : user && wishlist.data?.length ? <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-600 px-0.5 text-[9px] font-bold text-white">{wishlist.data.length}</span> : null}</button>
        </nav>
        <button type="button" aria-label="Toggle color theme" className="rounded-lg p-2 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600 active:scale-90 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}><Icon name={mode === 'dark' ? 'sun' : 'moon'} /></button>
      </div>
    </header>
  );
}
