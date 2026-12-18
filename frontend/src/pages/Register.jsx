import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { authApi } from '../api/authApi';
import { useApp } from '../appContext';
import { Alert, Card, Field, LoadingButton } from '../components/ui';
import { useToast } from '../components/toastContext';

const usernamePattern = /^[A-Za-z0-9._-]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\p{L}\p{N}\s])(?!.*\p{Cc})[\s\S]{8,128}$/u;

export default function Register() {
  const { setUser } = useApp();
  const navigate = useNavigate();
  const toast = useToast();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.register({ ...values, role: 'USER' });
      localStorage.setItem('token', response.token || '');
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      toast('Your account was created successfully.', { type: 'success' });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to create account');
      toast(err.message || 'Unable to create account. Please try again.', { type: 'error' });
    }
  };
  return <div className="mx-auto max-w-md py-8"><Card className="p-6 sm:p-9">
    <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Join the community</p><h1 className="text-3xl font-black tracking-tight">Create an account</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-400">Join Digitalshop to grab the best offers.</p>
    </div>
    {error ? <Alert severity="error" className="mt-4">{error}</Alert> : null}
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Field label="Name" autoComplete="name" {...register('name', { required: 'Name is required' })} error={errors.name?.message} />
      <Field label="Username" autoComplete="username" maxLength={30} {...register('username', { required: 'Username is required', minLength: { value: 3, message: 'Username must be at least 3 characters' }, maxLength: { value: 30, message: 'Username must be at most 30 characters' }, pattern: { value: usernamePattern, message: 'Use only letters, numbers, periods, underscores, and hyphens' } })} error={errors.username?.message} />
      <Field label="Email" type="email" autoComplete="email" maxLength={254} {...register('email', { required: 'Email is required', maxLength: { value: 254, message: 'Email must be at most 254 characters' } })} error={errors.email?.message} />
      <Field label="Password" type="password" autoComplete="new-password" maxLength={128} {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' }, maxLength: { value: 128, message: 'Password must be at most 128 characters' }, pattern: { value: passwordPattern, message: 'Use at least 8 characters with uppercase and lowercase letters, a number, and a symbol' } })} error={errors.password?.message} />
      <LoadingButton type="submit" className="w-full" loading={isSubmitting} loadingText="Creating...">Create account</LoadingButton>
    </form>
  </Card></div>;
}
