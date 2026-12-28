import { useLocation, useNavigate } from 'react-router';
import { Icon } from './ui';
import { useApp } from '../appContext';

const items = [
  { label: 'Home', icon: 'home', path: '/' },
  { label: 'Styles', icon: 'scissors', path: '/hairstyles' },
  { label: 'Shop', icon: 'bag', path: '/#shop' },
  { label: 'Saved', icon: 'heart', path: '/wishlist' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useApp();
  const go = (item) => {
    if (item.path === '/wishlist' && !user) navigate('/wishlist-access');
    else if (item.path === '/#shop') navigate('/', { state: { scrollToShop: true } });
    else navigate(item.path);
  };
  return <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/80 bg-white/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-lg dark:border-slate-700 dark:bg-slate-950/95 sm:hidden"><div className="mx-auto flex max-w-md items-center justify-around">{items.map((item) => {
    const active = item.path === '/' ? location.pathname === '/' : location.pathname === item.path;
    return <button key={item.label} type="button" onClick={() => go(item)} className={`flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[10px] font-bold transition active:scale-95 ${active ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'text-stone-500 dark:text-slate-400'}`}><Icon name={item.icon} size={18} /><span>{item.label}</span></button>;
  })}<button type="button" onClick={() => navigate(user ? `/profile/${user.id}` : '/login')} className={`flex min-h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[10px] font-bold transition active:scale-95 ${location.pathname.startsWith('/profile') ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900' : 'text-stone-500 dark:text-slate-400'}`}><Icon name="user" size={18} /><span>Account</span></button></div></nav>;
}
