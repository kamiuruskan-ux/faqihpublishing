import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { notify, ToastItem, ConfirmRequest, PromptRequest } from '../lib/notify';

export const NotificationHost: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmQueue, setConfirmQueue] = useState<ConfirmRequest[]>([]);
  const [promptQueue, setPromptQueue] = useState<PromptRequest[]>([]);
  const [promptValue, setPromptValue] = useState('');

  useEffect(() => {
    const unsubToast = notify.subscribeToast((toast) => {
      setToasts((prev) => [...prev.slice(-4), toast]);
      const timeout = toast.duration ?? 4500;
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, timeout);
    });

    const unsubConfirm = notify.subscribeConfirm((req) => {
      setConfirmQueue((prev) => [...prev, req]);
    });

    const unsubPrompt = notify.subscribePrompt((req) => {
      setPromptQueue((prev) => {
        if (prev.length === 0) {
          setPromptValue(req.defaultValue || '');
        }
        return [...prev, req];
      });
    });

    return () => {
      unsubToast();
      unsubConfirm();
      unsubPrompt();
    };
  }, []);

  const activeConfirm = confirmQueue[0] || null;
  const activePrompt = promptQueue[0] || null;

  useEffect(() => {
    if (!activeConfirm && !activePrompt) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeConfirm) {
          activeConfirm.resolve(false);
          setConfirmQueue((prev) => prev.slice(1));
        } else if (activePrompt) {
          activePrompt.resolve(null);
          setPromptQueue((prev) => {
            const next = prev.slice(1);
            if (next[0]) setPromptValue(next[0].defaultValue || '');
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeConfirm, activePrompt]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleConfirmResult = (result: boolean) => {
    if (!activeConfirm) return;
    activeConfirm.resolve(result);
    setConfirmQueue((prev) => prev.slice(1));
  };

  const handlePromptResult = (value: string | null) => {
    if (!activePrompt) return;
    activePrompt.resolve(value);
    setPromptQueue((prev) => {
      const next = prev.slice(1);
      setPromptValue(next[0]?.defaultValue || '');
      return next;
    });
  };

  const getToastStyles = (type: ToastItem['type']) => {
    switch (type) {
      case 'success':
        return {
          container: 'bg-slate-900 border-emerald-500/40 text-slate-100',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        };
      case 'error':
        return {
          container: 'bg-slate-900 border-rose-500/40 text-slate-100',
          icon: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        };
      case 'warning':
        return {
          container: 'bg-slate-900 border-amber-500/40 text-slate-100',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        };
      default:
        return {
          container: 'bg-slate-900 border-sky-500/40 text-slate-100',
          icon: <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        };
    }
  };

  return (
    <>
      {/* Toast Stack */}
      <div
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((toast) => {
          const style = getToastStyles(toast.type);
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-2xl backdrop-blur-md animate-fadeIn ${style.container}`}
            >
              {style.icon}
              <p className="text-xs sm:text-sm leading-relaxed flex-1 whitespace-pre-line font-medium">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirm Dialog */}
      {activeConfirm && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
          onClick={() => handleConfirmResult(false)}
        >
          <div
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-2xl border shrink-0 ${
                  activeConfirm.danger
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 id="confirm-dialog-title" className="font-serif text-lg font-bold text-white">
                  {activeConfirm.title || 'Konfirmasi'}
                </h3>
                <p id="confirm-dialog-desc" className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeConfirm.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => handleConfirmResult(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors"
              >
                {activeConfirm.cancelLabel || 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmResult(true)}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-lg ${
                  activeConfirm.danger
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-500/20'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                }`}
              >
                {activeConfirm.confirmLabel || 'Ya, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prompt Dialog */}
      {activePrompt && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-dialog-title"
          onClick={() => handlePromptResult(null)}
        >
          <form
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              handlePromptResult(promptValue);
            }}
          >
            <div className="space-y-1.5">
              <h3 id="prompt-dialog-title" className="font-serif text-lg font-bold text-white">
                {activePrompt.title || 'Input Diperlukan'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {activePrompt.message}
              </p>
            </div>

            <input
              type="text"
              autoFocus
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              placeholder={activePrompt.placeholder}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 transition-colors"
            />

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => handlePromptResult(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors"
              >
                {activePrompt.cancelLabel || 'Batal'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                {activePrompt.confirmLabel || 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
