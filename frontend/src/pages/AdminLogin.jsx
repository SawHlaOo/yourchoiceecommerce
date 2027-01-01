import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { authApi } from '../api/authApi';
import { useApp } from '../appContext';
import { Alert, Button, Card, Field, LoadingButton } from '../components/ui';
import { useToast } from '../components/toastContext';

export default function AdminLogin() {
  const { setUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.adminLogin(values);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      toast('Admin signed in successfully.', { type: 'success' });
      navigate(location.state?.from?.pathname || '/admin');
    } catch (err) {
      setError(err.message || 'Unable to sign in as admin');
      toast(err.message || 'Unable to sign in as admin. Please try again.', { type: 'error' });
    }
  };

  return <div className="mx-auto flex max-w-md items-center py-8 sm:min-h-[calc(100vh-16rem)]"><Card className="w-full p-6 sm:p-9">
    <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Admin access</p><h1 className="text-3xl font-black tracking-tight">Administrator sign in</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">Use the admin Telegram username and private admin password.</p>
    </div>
    {error ? <Alert severity="error" className="mt-4">{error}</Alert> : null}
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Field label="Telegram username" autoComplete="username" placeholder="@yourusername" maxLength={33} {...register('username', { required: 'Telegram username is required' })} error={errors.username?.message} />
      <Field label="Admin password" type="password" autoComplete="current-password" maxLength={72} {...register('password', { required: 'Admin password is required', maxLength: { value: 72, message: 'Password must be at most 72 characters' } })} error={errors.password?.message} />
      <LoadingButton type="submit" className="w-full" loading={isSubmitting} loadingText="Signing in...">Sign in as admin</LoadingButton>
    </form>
    <p className="mt-5 text-center text-sm text-slate-500">Customer? <Button variant="ghost" className="min-h-0 px-1 py-0 shadow-none hover:translate-y-0 hover:shadow-none" onClick={() => navigate('/login')}>Use customer sign in</Button></p>
  </Card></div>;
}
