import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((title, message, type = 'ok') => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 4500);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <div role="status" className="fixed bottom-6 right-6 z-50 w-[406px] max-w-[90vw] rounded-xl border border-line bg-white p-4 shadow-lg flex gap-3">
          <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${toast.type === 'ok' ? 'bg-brand' : 'bg-danger'}`} />
          <div><p className="text-sm font-semibold">{toast.title}</p><p className="text-xs text-mute">{toast.message}</p></div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
