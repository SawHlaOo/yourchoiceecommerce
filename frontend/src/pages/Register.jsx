import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { authApi } from '../api/authApi';
import { useApp } from '../appContext';
import { Alert, Button, Card, Field, LoadingButton, Modal } from '../components/ui';
import { useToast } from '../components/toastContext';
import { TELEGRAM_GROUP_URL } from '../utils/telegram';

const telegramUsernamePattern = /^@?[A-Za-z0-9_]{5,32}$/;

export default function Register() {
  const { setUser } = useApp();
  const navigate = useNavigate();
  const toast = useToast();
  const [error, setError] = useState('');
  const [groupPromptOpen, setGroupPromptOpen] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const onSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.register({ name: values.name, username: values.username });
      localStorage.setItem('token', response.token || '');
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      toast('Your account was created successfully.', { type: 'success' });
      setGroupPromptOpen(true);
    } catch (err) {
      setError(err.message || 'Unable to create account');
      toast(err.message || 'Unable to create account. Please try again.', { type: 'error' });
    }
  };
  return <div className="mx-auto max-w-md py-8"><Card className="p-6 sm:p-9">
    <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-blue-600 dark:text-blue-400">Join the community</p><h1 className="text-3xl font-black tracking-tight">Create an account</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-400">Join Digitalshop to grab the best offers.</p>
    <p className="mt-2 text-xs text-slate-500">No password is used. Telegram usernames are self-reported and not verified.</p>
    </div>
    {error ? <Alert severity="error" className="mt-4">{error}</Alert> : null}
    <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <Field label="Name" autoComplete="name" {...register('name', { required: 'Name is required' })} error={errors.name?.message} />
      <Field label="Telegram username" autoComplete="username" placeholder="@yourusername" maxLength={33} {...register('username', { required: 'Telegram username is required', pattern: { value: telegramUsernamePattern, message: 'Enter a valid Telegram username (5-32 letters, numbers, or underscores)' } })} error={errors.username?.message} />
      <LoadingButton type="submit" className="w-full" loading={isSubmitting} loadingText="Creating...">Create account</LoadingButton>
    </form>
  </Card>
  <Modal
    open={groupPromptOpen}
    onClose={() => { setGroupPromptOpen(false); navigate('/'); }}
    title="Would you like to join our Telegram group?"
    actions={<><Button variant="ghost" onClick={() => { setGroupPromptOpen(false); navigate('/'); }}>Not now</Button><Button as="a" href={TELEGRAM_GROUP_URL} target="_blank" rel="noopener noreferrer" variant="telegram">Join Telegram group</Button></>}
  >
    <p className="text-sm text-slate-600 dark:text-slate-300">You can join now or find this invite later on your profile. Group membership is not verified automatically.</p>
  </Modal>
  </div>;
}
