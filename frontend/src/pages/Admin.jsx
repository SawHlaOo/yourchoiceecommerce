import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { featureFlagApi } from '../api/featureFlagApi';
import { productApi } from '../api/productApi';
import { authApi } from '../api/authApi';
import { useToast } from '../components/toastContext';
import { Button, Card, ConfirmationDialog, EmptyState, ErrorState, Field, LoadingButton, Modal, Spinner } from '../components/ui';
import HairstyleManager from '../components/HairstyleManager';

const PRODUCT_BADGES = [{ value: '', label: 'No category' }, { value: 'Popular', label: 'Popular' }, { value: 'New arrivals', label: 'New arrivals' }, { value: 'Promotions', label: 'Promotions' }];
const emptyCardDraft = { name: '', description: '', image: '', price: '', originalPrice: '', brand: '', categories: [], slug: '', badge: '', stock: 0, isActive: true };
const slugify = (value) => String(value ?? '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'product';
const labelForFlag = (key) => key.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const normalizeFlagKey = (value) => String(value ?? '')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '');
const optionalText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);
const numericProductFields = ['price', 'originalPrice', 'stock'];
const sanitizeProductNumber = (field, value) => {
  if (value === '') return '';
  const sanitized = value.replace(/[^\d.]/g, '');
  if (!sanitized) return '0';
  const number = Number(sanitized);
  return Number.isFinite(number) ? String(Math.max(0, field === 'stock' ? Math.trunc(number) : number)) : '0';
};
const productCardPayload = (draft) => ({
  name: typeof draft.name === 'string' ? draft.name.trim() : '',
  image: typeof draft.image === 'string' ? draft.image.trim() : '',
  description: optionalText(draft.description),
  brand: optionalText(draft.brand),
  categories: draft.categories,
  slug: optionalText(draft.slug),
  badge: optionalText(draft.badge),
  price: Number(draft.price),
  originalPrice: draft.originalPrice === '' ? undefined : Number(draft.originalPrice),
  stock: Number(draft.stock),
  isActive: Boolean(draft.isActive),
});

function validateProductDraft(draft) {
  const errors = {};
  const imageIsValid = /^https?:\/\//i.test(draft.image.trim()) || /^data:image\/(png|jpeg|webp);base64,/i.test(draft.image.trim());
  if (!draft.name.trim()) errors.name = 'Product name is required.';
  if (!imageIsValid) errors.image = 'Enter a valid image URL or select an image file.';
  if (draft.price === '' || !Number.isFinite(Number(draft.price)) || Number(draft.price) < 0) errors.price = 'Enter a valid non-negative price.';
  if (draft.originalPrice !== '' && (!Number.isFinite(Number(draft.originalPrice)) || Number(draft.originalPrice) < 0)) errors.originalPrice = 'Enter a valid non-negative price.';
  if (draft.stock === '' || !Number.isInteger(Number(draft.stock)) || Number(draft.stock) < 0) errors.stock = 'Stock must be a non-negative whole number.';
  if (draft.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) errors.slug = 'Use lowercase letters, numbers, and hyphens for the slug.';
  if (draft.categories.length > 20) errors.categories = 'Choose no more than 20 categories.';
  return errors;
}

const resizeImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Unable to read the selected image.'));
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => reject(new Error('The selected file is not a valid image.'));
    image.onload = () => {
      let scale = Math.min(1, 800 / Math.max(image.width, image.height));
      let quality = 0.72;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Unable to process the selected image.'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= 700 * 1024) {
          resolve(dataUrl);
          return;
        }
        if (quality > 0.48) quality -= 0.06;
        else scale *= 0.8;
      }
      reject(new Error('The selected image could not be compressed enough. Please choose a smaller image.'));
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

function Toggle({ checked, disabled, onChange, label = 'Enabled' }) {
  return <label className="inline-flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-blue-600" checked={checked} disabled={disabled} onChange={onChange} /><span>{label}</span></label>;
}

export default function Admin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ key: '', enabled: false });
  const [flagFormError, setFlagFormError] = useState('');
  const [userDeleteId, setUserDeleteId] = useState('');
  const [productCardDraft, setProductCardDraft] = useState(emptyCardDraft);
  const [productFormErrors, setProductFormErrors] = useState({});
  const [selectedProductCard, setSelectedProductCard] = useState(null);
  const [openProductCard, setOpenProductCard] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [isImageProcessing, setIsImageProcessing] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const flagsQuery = useQuery({ queryKey: ['feature-flags-admin'], queryFn: featureFlagApi.list, select: (response) => response?.data ?? [] });
  const productsQuery = useQuery({ queryKey: ['admin-products'], queryFn: productApi.listAdminProducts, select: (response) => response?.data ?? [] });
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: authApi.listUsers, select: (response) => response?.users ?? [] });
  const invalidateFlags = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['feature-flags-admin'] }),
      queryClient.invalidateQueries({ queryKey: ['feature-flags'] }),
    ]);
  };
  const refreshProducts = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
      queryClient.invalidateQueries({ queryKey: ['products'] }),
    ]);
  };
  const showError = (error, fallback) => toast(error?.message || fallback, { type: 'error' });
  const copyUsernames = async (username) => {
    const usernames = username
      ? [`@${username}`]
      : (usersQuery.data || []).map((user) => `@${user.username}`);
    if (!usernames.length) return;
    try {
      await navigator.clipboard.writeText(usernames.join('\n'));
      toast(username ? 'Telegram username copied.' : 'All Telegram usernames copied.', { type: 'success' });
    } catch (error) {
      showError(error, 'Unable to copy Telegram usernames. Check clipboard permissions.');
    }
  };

  const createMutation = useMutation({
    mutationFn: featureFlagApi.create,
    onSuccess: async () => {
      await invalidateFlags();
      setOpen(false);
      setDraft({ key: '', enabled: false });
      setFlagFormError('');
      toast('Feature flag created successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to create the feature flag.'),
  });
  const updateMutation = useMutation({
    mutationFn: ({ key, payload }) => featureFlagApi.update(key, payload),
    onSuccess: async () => { await invalidateFlags(); toast('Feature flag updated successfully.', { type: 'success' }); },
    onError: (error) => showError(error, 'Unable to update the feature flag.'),
  });
  const removeMutation = useMutation({
    mutationFn: featureFlagApi.remove,
    onSuccess: async () => {
      await invalidateFlags();
      setConfirmation(null);
      toast('Feature flag deleted successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to delete the feature flag.'),
  });
  const deleteUserMutation = useMutation({
    mutationFn: (id) => authApi.deleteUser(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setConfirmation(null);
      setUserDeleteId('');
      toast('User deleted successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to delete this user.'),
  });
  const productCardMutation = useMutation({
    mutationFn: ({ id, payload }) => id ? productApi.updateProduct(id, payload) : productApi.createProduct(payload),
    onSuccess: async (_data, variables) => {
      await refreshProducts();
      setSelectedProductCard(null);
      setProductCardDraft(emptyCardDraft);
      setProductFormErrors({});
      setOpenProductCard(false);
      toast(variables.id ? 'Product updated successfully.' : 'Product saved successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to save the product. Your form data is still here.'),
  });
  const deactivateMutation = useMutation({
    mutationFn: productApi.deactivateProduct,
    onSuccess: async () => {
      await refreshProducts();
      setConfirmation(null);
      toast('Product updated successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to update this product.'),
  });
  const deleteProductMutation = useMutation({
    mutationFn: productApi.deleteProduct,
    onSuccess: async () => {
      await refreshProducts();
      setConfirmation(null);
      toast('Product deleted successfully.', { type: 'success' });
    },
    onError: (error) => showError(error, 'Unable to delete this product.'),
  });

  const productCategoryOptions = [...PRODUCT_BADGES, ...(flagsQuery.data || [])
    .filter((flag) => flag.enabled && !PRODUCT_BADGES.some((option) => option.value.toLowerCase().replace(/\s/g, '_') === flag.key))
    .map((flag) => ({ value: labelForFlag(flag.key), label: labelForFlag(flag.key) }))];

  const closeProductModal = () => {
    if (productCardMutation.isPending || isImageProcessing) return;
    setOpenProductCard(false);
    setSelectedProductCard(null);
    setProductCardDraft(emptyCardDraft);
    setProductFormErrors({});
  };
  const openNewProduct = () => {
    setSelectedProductCard(null);
    setProductCardDraft(emptyCardDraft);
    setProductFormErrors({});
    setOpenProductCard(true);
  };
  const openProductForEdit = async (item) => {
    if (editingProductId !== null) return;
    setEditingProductId(item.id);
    try {
      const response = await productApi.getProduct(item.id);
      const product = response?.data ?? response;
      setSelectedProductCard(product.id);
      setProductCardDraft({
        ...emptyCardDraft,
        ...product,
        description: product.description || '',
        brand: product.brand || '',
        categories: product.categories || (product.category ? [product.category] : []),
        slug: product.slug || '',
        badge: product.badge || '',
        image: product.image || '',
        price: product.price ?? '',
        originalPrice: product.originalPrice ?? '',
      });
      setProductFormErrors({});
      setOpenProductCard(true);
    } catch (error) {
      showError(error, 'Unable to load this product for editing.');
    } finally {
      setEditingProductId(null);
    }
  };
  const updateProductField = (field, value) => {
    setProductCardDraft((current) => ({ ...current, [field]: value }));
    setProductFormErrors((current) => ({ ...current, [field]: undefined }));
  };
  const submitProduct = () => {
    const errors = validateProductDraft(productCardDraft);
    setProductFormErrors(errors);
    if (Object.keys(errors).length) return;
    productCardMutation.mutate({ id: selectedProductCard, payload: productCardPayload(productCardDraft) });
  };
  const handleImageFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast('Choose a PNG, JPEG, or WebP image.', { type: 'error' });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast('Choose an image smaller than 8 MB.', { type: 'error' });
      return;
    }

    setIsImageProcessing(true);
    try {
      const image = await resizeImage(file);
      setProductCardDraft((current) => ({ ...current, image }));
      setProductFormErrors((current) => ({ ...current, image: undefined }));
      toast('Image is ready to save with your product.', { type: 'success' });
    } catch (error) {
      showError(error, 'Unable to prepare the selected image.');
    } finally {
      setIsImageProcessing(false);
    }
  };
  const saveFlag = () => {
    const key = normalizeFlagKey(draft.key);
    if (key.length < 2 || !/^[a-z0-9]+(?:[_-][a-z0-9]+)*$/.test(key)) {
      setFlagFormError('Use at least two lowercase letters or numbers, separated by underscores or hyphens.');
      return;
    }
    setFlagFormError('');
    createMutation.mutate({ key, enabled: draft.enabled });
  };
  const confirmDelete = () => {
    if (!confirmation) return;
    if (confirmation.type === 'product') deleteProductMutation.mutate(confirmation.value);
    else if (confirmation.type === 'deactivate') deactivateMutation.mutate(confirmation.value);
    else if (confirmation.type === 'category') removeMutation.mutate(confirmation.value);
    else if (confirmation.type === 'user') deleteUserMutation.mutate(confirmation.value);
  };
  const deletePending = confirmation?.type === 'product'
    ? deleteProductMutation.isPending
    : confirmation?.type === 'deactivate'
      ? deactivateMutation.isPending
      : confirmation?.type === 'category'
        ? removeMutation.isPending
        : confirmation?.type === 'user' && deleteUserMutation.isPending;
  const deleteLoadingText = confirmation?.type === 'deactivate' ? 'Updating...' : 'Deleting...';
  const deleteConfirmText = confirmation?.type === 'deactivate' ? 'Deactivate' : 'Delete';

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Control center</p><h1 className="text-3xl font-black tracking-tight">Admin dashboard</h1><p className="mt-2 text-slate-500">Manage feature flags, products, and admin tools.</p></div>
        <Button onClick={() => { setFlagFormError(''); setOpen(true); }}>Create flag</Button>
      </div>

      <section className="mb-12">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><h2 className="text-2xl font-black tracking-tight">Product cards</h2><p className="mt-1 text-sm text-slate-500">Manage prices, stock, images, brands, categories, and status.</p></div>
          <Button onClick={openNewProduct}>New product card</Button>
        </div>
        {productsQuery.isLoading ? <div className="grid gap-5 md:grid-cols-2" role="status" aria-label="Loading products">{[1, 2, 3, 4].map((item) => <Card key={item} className="animate-pulse p-5"><div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" /><div className="mt-4 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" /><div className="mt-6 h-10 rounded bg-slate-200 dark:bg-slate-700" /></Card>)}</div>
          : productsQuery.isError ? <ErrorState message={productsQuery.error.message} onRetry={() => productsQuery.refetch()} />
            : !productsQuery.data.length ? <EmptyState title="No products yet">Create a product card to begin building your catalog.</EmptyState>
              : <div className="grid gap-5 md:grid-cols-2">{productsQuery.data.map((item) => (
                <Card key={item.id} className="p-5">
                  <div className="flex justify-between gap-3"><h3 className="font-extrabold">{item.name}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{item.isActive ? 'Active' : 'Inactive'}</span></div>
                  <p className="mt-2 text-sm text-slate-500">${Number(item.price).toFixed(2)} · Stock: {item.stock} · {item.brand || 'No brand'}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="outline" className="px-3 py-1.5" onClick={() => navigate(`/products/${encodeURIComponent(item.slug || slugify(item.name) || item.id)}`)}>View</Button>
                    <LoadingButton variant="outline" className="px-3 py-1.5" loading={editingProductId === item.id} loadingText="Loading..." disabled={editingProductId !== null && editingProductId !== item.id} onClick={() => openProductForEdit(item)}>Edit</LoadingButton>
                    {item.isActive ? <Button variant="dangerOutline" className="px-3 py-1.5" onClick={() => setConfirmation({ type: 'deactivate', value: item.id, label: item.name })}>Deactivate</Button> : null}
                    <Button variant="dangerOutline" className="px-3 py-1.5" onClick={() => setConfirmation({ type: 'product', value: item.id, label: item.name })}>Delete</Button>
                  </div>
                </Card>
              ))}</div>}
      </section>

      <HairstyleManager />

      <section className="mb-10">
        <h2 className="text-2xl font-bold">Feature flags</h2>
        <p className="mb-4 text-sm text-slate-500">Changes are saved to the server and visible to customers.</p>
        {flagsQuery.isLoading ? <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading categories">{[1, 2].map((item) => <Card key={item} className="h-32 animate-pulse bg-slate-100 dark:bg-slate-800" />)}</div>
          : flagsQuery.isError ? <ErrorState message={flagsQuery.error.message} onRetry={() => flagsQuery.refetch()} />
            : !flagsQuery.data.length ? <EmptyState title="No feature flags yet">Create a feature flag to configure product categories.</EmptyState>
              : <div className="grid gap-4 md:grid-cols-2">{flagsQuery.data.map((flag) => (
                <Card key={flag.id} className="p-4">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-bold">{labelForFlag(flag.key)}</h3><span className={`rounded-full px-2 py-1 text-xs font-semibold ${flag.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{flag.enabled ? 'Enabled' : 'Disabled'}</span></div>
                  <p className="my-3 text-sm text-slate-500">{flag.description || 'No description provided.'}</p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2"><Toggle checked={Boolean(flag.enabled)} disabled={updateMutation.isPending} onChange={() => updateMutation.mutate({ key: flag.key, payload: { enabled: !flag.enabled } })} />{updateMutation.isPending && updateMutation.variables?.key === flag.key ? <Spinner label="Updating feature flag" className="h-4 w-4" /> : null}</div>
                    <Button variant="dangerOutline" className="px-3 py-1.5" disabled={removeMutation.isPending} onClick={() => setConfirmation({ type: 'category', value: flag.key, label: labelForFlag(flag.key) })}>Delete</Button>
                  </div>
                </Card>
              ))}</div>}
      </section>

      <section className="mb-10">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><h2 className="text-2xl font-bold">Registered Telegram usernames</h2><p className="mt-1 text-sm text-slate-500">Copy usernames to manage group invitations. These handles are self-reported and membership is not verified.</p></div>
          <Button variant="outline" disabled={!usersQuery.data?.length} onClick={() => copyUsernames()}>Copy all usernames</Button>
        </div>
        {usersQuery.isLoading ? <Card className="h-24 animate-pulse bg-slate-100 dark:bg-slate-800" role="status" aria-label="Loading registered users" />
          : usersQuery.isError ? <ErrorState message={usersQuery.error.message} onRetry={() => usersQuery.refetch()} />
            : !usersQuery.data.length ? <EmptyState title="No registered customers yet">Registered Telegram usernames will appear here.</EmptyState>
              : <Card className="divide-y divide-slate-200 p-2 dark:divide-slate-700">{usersQuery.data.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-3 px-3 py-3">
                  <div className="min-w-0"><p className="truncate font-semibold">{user.name}</p><p className="truncate text-sm text-slate-500">@{user.username}</p></div>
                  <Button variant="outline" className="shrink-0 px-3 py-1.5" onClick={() => copyUsernames(user.username)}>Copy</Button>
                </div>
              ))}</Card>}
      </section>

      <section className="rounded-2xl border p-5">
        <h2 className="text-2xl font-bold">Admin user cleanup</h2>
        <p className="my-2 text-sm text-slate-500">Enter a user ID to delete that account. This action is admin-only.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end"><Field label="User ID" type="number" min="1" value={userDeleteId} onChange={(event) => setUserDeleteId(event.target.value)} className="sm:w-52" /><Button variant="danger" disabled={!Number.isInteger(Number(userDeleteId)) || Number(userDeleteId) < 1} onClick={() => setConfirmation({ type: 'user', value: Number(userDeleteId), label: `User ${userDeleteId}` })}>Delete user</Button></div>
      </section>

      <Modal open={open} onClose={() => { if (!createMutation.isPending) setOpen(false); }} title="Create feature flag" actions={<><Button variant="ghost" disabled={createMutation.isPending} onClick={() => setOpen(false)}>Cancel</Button><LoadingButton loading={createMutation.isPending} loadingText="Creating..." disabled={!normalizeFlagKey(draft.key)} onClick={saveFlag}>Save flag</LoadingButton></>}>
        <div className="space-y-4"><Field label="Category key" placeholder="flash_sale" value={draft.key} onChange={(event) => { setDraft({ ...draft, key: event.target.value }); setFlagFormError(''); }} error={flagFormError} /><Toggle checked={draft.enabled} onChange={() => setDraft({ ...draft, enabled: !draft.enabled })} /></div>
      </Modal>

      <Modal open={openProductCard} onClose={closeProductModal} title={selectedProductCard ? 'Edit product card' : 'Create product card'} actions={<><Button variant="ghost" disabled={productCardMutation.isPending || isImageProcessing} onClick={closeProductModal}>Cancel</Button><LoadingButton loading={productCardMutation.isPending} loadingText={selectedProductCard ? 'Updating...' : 'Saving...'} disabled={isImageProcessing} onClick={submitProduct}>{selectedProductCard ? 'Update product' : 'Save product'}</LoadingButton></>}>
        <div className="space-y-3">
          {['name', 'brand', 'slug', 'price', 'originalPrice', 'stock'].map((field) => {
            const labels = { name: 'Name', brand: 'Brand', slug: 'Slug', price: 'Price', originalPrice: 'Original price (optional)', stock: 'Stock' };
            const numeric = numericProductFields.includes(field);
            return <Field key={field} label={labels[field]} type={numeric ? 'number' : 'text'} min={numeric ? 0 : undefined} step={field === 'stock' ? 1 : 'any'} error={productFormErrors[field]} value={productCardDraft[field]} onChange={(event) => updateProductField(field, numeric ? sanitizeProductNumber(field, event.target.value) : event.target.value)} />;
          })}
          <div>
            <Field label="Image URL (or choose an image file below)" placeholder="https://..." value={productCardDraft.image.startsWith('data:') ? '' : productCardDraft.image} error={productFormErrors.image} onChange={(event) => updateProductField('image', event.target.value)} />
            <label className={`mt-2 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-blue-300 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200 ${isImageProcessing ? 'cursor-wait opacity-70' : ''}`}>
              <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" disabled={isImageProcessing} onChange={handleImageFile} />
              {isImageProcessing ? <><Spinner label="Preparing image" className="h-4 w-4" />Preparing image...</> : productCardDraft.image.startsWith('data:') ? 'Image selected - choose another' : 'Choose image from device'}
            </label>
            {productCardDraft.image ? <img className="mt-3 h-36 w-full rounded-lg object-cover" src={productCardDraft.image} alt="Product preview" /> : null}
          </div>
          <label className="block text-sm font-medium">Description<textarea className="mt-1 block w-full rounded-lg border bg-white px-3 py-2.5 dark:bg-slate-900" rows="3" value={productCardDraft.description} onChange={(event) => updateProductField('description', event.target.value)} /></label>
          <fieldset><legend className="text-sm font-medium">Categories</legend><div className="mt-1 grid gap-2 sm:grid-cols-2">{productCategoryOptions.filter((option) => option.value).map((option) => <label key={option.value} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><input type="checkbox" checked={productCardDraft.categories.includes(option.value)} onChange={(event) => { const categories = event.target.checked ? [...productCardDraft.categories, option.value] : productCardDraft.categories.filter((category) => category !== option.value); updateProductField('categories', categories); }} />{option.label}</label>)}</div>{flagsQuery.isLoading ? <p className="mt-2 flex items-center gap-2 text-xs text-slate-500" role="status"><Spinner label="Loading custom categories" className="h-3.5 w-3.5" />Loading custom categories...</p> : flagsQuery.isError ? <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-red-700"><span>{flagsQuery.error.message || 'Custom categories are unavailable.'}</span><Button variant="outline" className="min-h-8 px-2 py-1 text-xs" onClick={() => flagsQuery.refetch()}>Retry</Button></div> : null}{productFormErrors.categories ? <p className="mt-1 text-xs text-red-600" role="alert">{productFormErrors.categories}</p> : null}</fieldset>
          <Toggle checked={Boolean(productCardDraft.isActive)} onChange={(event) => updateProductField('isActive', event.target.checked)} label="Active" />
        </div>
      </Modal>

      <ConfirmationDialog
        open={Boolean(confirmation)}
        onClose={() => { if (!deletePending) setConfirmation(null); }}
        title={`${confirmation?.type === 'deactivate' ? 'Deactivate' : 'Delete'} ${confirmation?.label || 'item'}?`}
        onConfirm={confirmDelete}
        confirmText={deleteConfirmText}
        loadingText={deleteLoadingText}
        variant={confirmation?.type === 'deactivate' ? 'primary' : 'danger'}
        isLoading={Boolean(deletePending)}
      >
        {confirmation?.type === 'deactivate' ? 'This product will no longer be visible to customers.' : 'This action cannot be undone.'}
      </ConfirmationDialog>
    </div>
  );
}
