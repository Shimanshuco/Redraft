import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Toast } from '../components/ui';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const value = useMemo(() => {
    const add = (type) => (message) => {
      const id = nextId++;
      setToasts((list) => [...list, { id, type, message }]);
      setTimeout(() => remove(id), type === 'error' ? 8000 : 4500);
    };
    return { success: add('success'), error: add('error') };
  }, [remove]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2" aria-live="polite">
        {toasts.map((toast) => <Toast key={toast.id} {...toast} onClose={() => remove(toast.id)} />)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
