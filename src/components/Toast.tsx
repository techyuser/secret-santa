import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import type { Toast } from '../types';

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

const toastIcons = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const toastBorderStyles = {
  success: 'border-[#2A624E]/60',
  error: 'border-[#9E2633]/60',
  warning: 'border-[#DFC07A]/50',
  info: 'border-[#F5F0E6]/[0.14]',
};

const iconStyles = {
  success: 'text-[#8FC4AD]',
  error: 'text-[#E5A0A7]',
  warning: 'text-[#DFC07A]',
  info: 'text-[#DFC07A]',
};

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div
      className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[90] flex flex-col gap-2.5 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const [isExiting, setIsExiting] = useState(false);
  const Icon = toastIcons[toast.type];

  const dismiss = useCallback(() => {
    setIsExiting(true);
    window.setTimeout(() => onRemove(toast.id), 260);
  }, [onRemove, toast.id]);

  useEffect(() => {
    const duration = toast.duration ?? 4000;
    const timer = window.setTimeout(dismiss, duration);
    return () => window.clearTimeout(timer);
  }, [toast.duration, dismiss]);

  return (
    <div
      className={`pointer-events-auto rounded-[6px] bg-[#0B0F17]/94 backdrop-blur-xl border ${
        toastBorderStyles[toast.type]
      } px-4 py-3.5 w-full sm:w-[340px] shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${
        isExiting ? 'toast-exit' : 'toast-enter'
      }`}
      role="alert"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${iconStyles[toast.type]}`} strokeWidth={1.6} aria-hidden="true" />

        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-[#F5F0E6] leading-snug">{toast.title}</p>
          {toast.message && (
            <p className="text-[12px] text-[#F5F0E6]/58 font-light mt-0.5 leading-relaxed">
              {toast.message}
            </p>
          )}
        </div>

        <button
          onClick={dismiss}
          className="p-1 text-[#F5F0E6]/38 hover:text-[#F5F0E6] transition-colors flex-shrink-0 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
