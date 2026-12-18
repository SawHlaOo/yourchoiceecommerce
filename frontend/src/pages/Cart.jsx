import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { productApi } from '../api/productApi';
import { Button, EmptyState, ErrorState, LoadingButton, Card } from '../components/ui';
import { useToast } from '../components/toastContext';

export default function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const cart = useQuery({ queryKey: ['cart'], queryFn: productApi.listCart, select: (response) => response?.data ?? [] });
  const remove = useMutation({
    mutationFn: (id) => productApi.removeFromCart(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['cart'] }); toast('Item removed from your cart.', { type: 'success' }); },
    onError: (error) => toast(error.message || 'Unable to update your cart.', { type: 'error' }),
  });
  if (cart.isLoading) return <div className="mx-auto max-w-3xl animate-pulse space-y-3 py-8" role="status" aria-label="Loading cart">{[1, 2, 3].map((item) => <div key={item} className="h-24 rounded-2xl border bg-slate-100 dark:bg-slate-800" />)}</div>;
  if (cart.error) return <div className="mx-auto max-w-3xl py-8"><ErrorState message={cart.error.message} onRetry={() => cart.refetch()} /></div>;
  return <div className="mx-auto max-w-3xl py-4 sm:py-6"><div className="mb-8"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Ready when you are</p><h1 className="text-3xl font-black tracking-tight">Cart</h1></div>
    {!cart.data.length ? <EmptyState title="Your cart is empty">Add a few products to get started.</EmptyState> : <div className="space-y-3">
      {cart.data.map((entry) => <Card key={entry.id} className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center"><div><h2 className="font-extrabold">{entry.product?.name}</h2><p className="mt-1 text-sm text-slate-500">Quantity: {entry.quantity} <span className="mx-1">·</span> ${Number(entry.product?.price ?? 0).toFixed(2)}</p></div><LoadingButton variant="dangerOutline" loading={remove.isPending && remove.variables === entry.productId} loadingText="Removing..." disabled={remove.isPending} onClick={() => remove.mutate(entry.productId)}>Remove</LoadingButton></Card>)}
      <Button className="w-full" onClick={() => navigate('/checkout')}>Continue to checkout</Button>
    </div>}
  </div>;
}
