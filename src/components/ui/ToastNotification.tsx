import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useSkillSwap } from '../../context/SkillSwapContext';

export const ToastNotification: React.FC = () => {
  const { toasts, dismissToast } = useSkillSwap();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#3878F6] shrink-0 mt-0.5" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[#FFFFFF] dark:bg-[#191D2D] border border-[#E8EAF0] dark:border-[#2E354D] shadow-lg animate-panel-enter"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#171923] dark:text-[#F1F5F9]">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-[#737B8C] dark:text-[#94A3B8] leading-relaxed">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-[#737B8C] hover:text-[#171923] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
