import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/ui';
import { useToast } from '../components/toastContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80';
function productFromItem(item) {
  const product = item?.product || item; const price = Number(product?.price ?? 0); const originalPrice = product?.originalPrice == null ? null : Number(product.originalPrice);
  return { ...product, image: product?.image || product?.thumbnail || FALLBACK_IMAGE, price, originalPrice, discount: originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0 };
}

export default function Wishlist() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const wishlist = useQuery({ queryKey: ['wishlist'], queryFn: productApi.listWishlist, select: (response) => response?.data ?? [] });
  const removeMutation = useMutation({
    mutationFn: (productId) => productApi.removeFromWishlist(productId),
    onMutate: async (productId) => { await queryClient.cancelQueries({ queryKey: ['wishlist'] }); const previousWishlist = queryClient.getQueryData(['wishlist']); queryClient.setQueryData(['wishlist'], (current = { success: true, data: [] }) => ({ ...current, data: (current.data || []).filter((entry) => (entry.productId || entry.product?.id) !== productId) })); return { previousWishlist }; },
    onError: (error, _productId, context) => { if (context?.previousWishlist) queryClient.setQueryData(['wishlist'], context.previousWishlist); toast(error.message || 'Unable to update your wishlist.', { type: 'error' }); },
    onSuccess: () => toast('Product removed from your wishlist.', { type: 'success' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });
  if (wishlist.isLoading) return <div className="py-8"><ProductGridSkeleton /></div>;
  if (wishlist.error) return <div className="py-8"><ErrorState message={wishlist.error.message} onRetry={() => wishlist.refetch()} /></div>;
  return <div className="py-2 sm:py-4"><div className="mb-8"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Saved for later</p><h1 className="text-3xl font-black tracking-tight">Wishlist</h1><p className="mt-2 text-slate-500">Save products you want to buy later.</p></div>
    {!wishlist.data.length ? <EmptyState title="Your wishlist is empty">Save products you love and they’ll appear here.</EmptyState> : <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">{wishlist.data.map((entry) => { const product = productFromItem(entry); return <ProductCard key={entry.id || product.id} item={product} isFavorite isFavoriteLoading={removeMutation.isPending && removeMutation.variables === product.id} isFavoriteDisabled={removeMutation.isPending} onFavorite={() => removeMutation.mutate(product.id)} />; })}</div>}
  </div>;
}
