import { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastProps {
  toast: ToastData;
  onClose: (id: string) => void;
}

const config = {
  success: { icon: CheckCircle2, bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', iconColor: 'text-emerald-500' },
  error: { icon: XCircle, bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-800', iconColor: 'text-rose-500' },
  warning: { icon: AlertCircle, bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', iconColor: 'text-amber-500' },
  info: { icon: Info, bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', iconColor: 'text-blue-500' },
};

export function Toast({ toast, onClose }: ToastProps) {
  const c = config[toast.type];
  const Icon = c.icon;

  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  return (
    <div className={`flex items-start gap-3 rounded-xl border ${c.bg} ${c.border} px-4 py-3 shadow-lg animate-slide-up`}>
      <Icon className={`h-5 w-5 flex-shrink-0 ${c.iconColor}`} />
      <p className={`flex-1 text-sm font-medium ${c.text}`}>{toast.message}</p>
      <button onClick={() => onClose(toast.id)} className={`flex-shrink-0 ${c.iconColor} hover:opacity-70`}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
