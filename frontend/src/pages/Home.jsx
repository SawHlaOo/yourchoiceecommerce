import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { featureFlagApi } from '../api/featureFlagApi';
import { productApi } from '../api/productApi';
import { useApp } from '../appContext';
import ProductCard from '../components/ProductCard';
import { Button, EmptyState, ErrorState, Icon, ProductGridSkeleton } from '../components/ui';
import { useToast } from '../components/toastContext';

function CatalogSection({ title, items, isLoading, isError, error, onRetry, search, filter, wishlistIds, pendingFavoriteId, onFavorite }) {
  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    const normalize = (value) => value?.toLowerCase().replace(/[_-]+/g, ' ').trim();
    return items.filter((item) => {
      const categories = item.categories || (item.category ? [item.category] : []);
      return (!filter || categories.some((category) => normalize(category) === normalize(filter))) && (!term || item.name?.toLowerCase().includes(term));
    });
  }, [items, search, filter]);
  return <section className="mt-12 sm:mt-16"><div className="mb-5 flex items-end justify-between gap-4"><div><p className="mb-1 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Curated for you</p><h2 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h2></div><span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">{visibleItems.length} available</span></div>{isLoading ? <ProductGridSkeleton /> : isError ? <ErrorState message={error?.message || `Unable to load ${title.toLowerCase()}.`} onRetry={onRetry} /> : <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">{visibleItems.map((item) => <ProductCard key={item.id} item={item} isFavorite={wishlistIds.has(item.id)} isFavoriteLoading={pendingFavoriteId === item.id} isFavoriteDisabled={pendingFavoriteId !== null} onFavorite={onFavorite} />)}{!visibleItems.length ? <div className="col-span-full"><EmptyState title={search || filter ? 'No matching products' : 'No products available'}>{search || filter ? 'Try a different search or category.' : 'Check back soon for new products.'}</EmptyState></div> : null}</div>}</section>;
}

export default function Home() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { mode, user } = useApp();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const featureFlags = useQuery({ queryKey: ['feature-flags'], queryFn: featureFlagApi.list, select: (response) => response?.data ?? [] });
  const products = useQuery({ queryKey: ['products'], queryFn: () => productApi.listProducts(), retry: 2, select: (response) => response?.data ?? [] });
  const wishlist = useQuery({ queryKey: ['wishlist'], queryFn: productApi.listWishlist, enabled: Boolean(user), select: (response) => response?.data ?? [] });
  useEffect(() => {
    if (wishlist.error) toast(wishlist.error.message || 'Unable to load your wishlist.', { type: 'error' });
  }, [toast, wishlist.error]);
  const wishlistMutation = useMutation({
    mutationFn: ({ id, active }) => active ? productApi.removeFromWishlist(id) : productApi.addToWishlist(id),
    onMutate: async ({ id, active }) => { await queryClient.cancelQueries({ queryKey: ['wishlist'] }); const previous = queryClient.getQueryData(['wishlist']); queryClient.setQueryData(['wishlist'], (current = { success: true, data: [] }) => ({ ...current, data: active ? (current.data || []).filter((entry) => (entry.productId || entry.product?.id) !== id) : [...(current.data || []), { id: `pending-${id}`, productId: id }] })); return { previous }; },
    onSuccess: (_data, variables) => toast(variables.active ? 'Product removed from your wishlist.' : 'Product added to your wishlist.', { type: 'success' }),
    onError: (error, _variables, context) => { if (context?.previous) queryClient.setQueryData(['wishlist'], context.previous); toast(error.message || 'Unable to update your wishlist.', { type: 'error' }); },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });
  const items = products.data || []; const wishlistIds = new Set((wishlist.data || []).map((entry) => entry.productId || entry.product?.id)); const pendingFavoriteId = wishlistMutation.isPending ? wishlistMutation.variables?.id : null;
  const handleFavorite = (item) => {
    if (!user) {
      navigate('/wishlist-access');
      return;
    }
    wishlistMutation.mutate({ id: item.id, active: wishlistIds.has(item.id) });
  };
  return <div className="py-2 sm:py-4">
    <section className={`relative overflow-hidden rounded-[2rem] border p-6 shadow-[0_25px_70px_-35px_rgba(37,99,235,.45)] sm:p-10 lg:p-14 ${mode === 'dark' ? 'bg-gradient-to-br from-blue-950 to-slate-900' : 'bg-gradient-to-br from-blue-50 to-violet-50'}`}>
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border-[24px] border-white/30 dark:border-blue-400/10" />
      <div className="relative max-w-2xl space-y-5"><p className="text-xs font-bold uppercase tracking-[.22em] text-blue-600 dark:text-blue-300">Discover your next favorite</p><h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">မင်္ဂလာပါ-Your choice မှကြိုဆိုပါတယ်။</h1><p className="max-w-lg text-base text-slate-600 dark:text-blue-100">လူကြီးမင်းဝယ်ယူလိုသည့် ပစ္စည်းများကို ယုံကြည် စိတ်ချစွာဝယ်ယူနိုင်ပါတယ်။</p>
        <label className="relative block max-w-xl"><span className="sr-only">Search here</span><Icon name="search" size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input aria-label="Search here" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." className="w-full rounded-2xl border border-white/80 bg-white/85 py-3.5 pl-11 pr-4 shadow-lg shadow-blue-900/5 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-600 dark:bg-slate-900/80" /></label>
      </div>
    </section>
    <div className="mt-6 flex flex-wrap gap-2">{featureFlags.isLoading ? <div className="flex gap-2" aria-label="Loading categories" role="status">{[1, 2, 3].map((item) => <div key={item} className="h-10 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />)}</div> : featureFlags.isError ? <ErrorState className="w-full py-4" message={featureFlags.error.message || 'Categories are temporarily unavailable.'} onRetry={() => featureFlags.refetch()} /> : (featureFlags.data || []).filter((flag) => flag.enabled).map((flag) => <Button key={flag.key} variant={filter === flag.key ? 'primary' : 'outline'} className="rounded-full" onClick={() => setFilter(filter === flag.key ? '' : flag.key)}>{flag.key.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</Button>)}</div>
    <CatalogSection title="Products" items={items} isLoading={products.isLoading} isError={products.isError} error={products.error} onRetry={() => products.refetch()} search={search} filter={filter} wishlistIds={wishlistIds} pendingFavoriteId={pendingFavoriteId} onFavorite={handleFavorite} />
  </div>;
}
