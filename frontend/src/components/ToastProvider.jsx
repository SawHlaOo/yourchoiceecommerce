import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './ui';
import { ToastContext } from './toastContext';

let nextToastId = 0;

const toastStyles = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100',
  info: 'border-blue-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
};

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.duration, toast.id]);

  return (
    <div className={`flex min-w-72 max-w-sm items-start gap-3 rounded-xl border p-4 shadow-xl ${toastStyles[toast.type] || toastStyles.info}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <span className="flex-1 text-sm font-medium">{toast.message}</span>
      <button type="button" className="rounded p-0.5 opacity-70 hover:opacity-100" aria-label="Dismiss notification" onClick={() => onDismiss(toast.id)}><Icon name="close" size={16} /></button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const lastToastRef = useRef(null);
  const addToast = useCallback((message, { type = 'info', duration = 5000 } = {}) => {
    const id = ++nextToastId;
    if (lastToastRef.current?.message === message && Date.now() - lastToastRef.current.createdAt < 1000) return lastToastRef.current.id;
    lastToastRef.current = { id, message, createdAt: Date.now() };
    setToasts((current) => [...current, { id, message, type, duration }]);
    return id;
  }, []);
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  useEffect(() => {
    const handleToast = (event) => {
      const { message, type = 'info' } = event.detail || {};
      if (message) addToast(message, { type });
    };
    window.addEventListener('digitalshop:toast', handleToast);
    return () => window.removeEventListener('digitalshop:toast', handleToast);
  }, [addToast]);

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {toasts.map((toast) => <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />)}
      </div>
    </ToastContext.Provider>
  );
}

