export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface ConfirmRequest {
  id: string;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  resolve: (value: boolean) => void;
}

export interface PromptRequest {
  id: string;
  title?: string;
  message: string;
  defaultValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  resolve: (value: string | null) => void;
}

type ToastListener = (toast: ToastItem) => void;
type ConfirmListener = (req: ConfirmRequest) => void;
type PromptListener = (req: PromptRequest) => void;

const toastListeners = new Set<ToastListener>();
const confirmListeners = new Set<ConfirmListener>();
const promptListeners = new Set<PromptListener>();

function inferToastType(message: string): ToastType {
  const lower = message.toLowerCase();
  if (
    lower.includes('berhasil') ||
    lower.includes('sukses') ||
    lower.includes('tersimpan') ||
    lower.includes('disalin') ||
    message.includes('✅')
  ) {
    return 'success';
  }
  if (
    lower.includes('gagal') ||
    lower.includes('error') ||
    lower.includes('salah') ||
    lower.includes('tidak ditemukan') ||
    lower.includes('tidak diizinkan') ||
    message.includes('❌')
  ) {
    return 'error';
  }
  if (
    lower.includes('wajib') ||
    lower.includes('mohon') ||
    lower.includes('silakan') ||
    lower.includes('belum') ||
    lower.includes('peringatan') ||
    message.includes('⚠️')
  ) {
    return 'warning';
  }
  return 'info';
}

function emitToast(type: ToastType, message: string, duration = 4500) {
  const item: ToastItem = {
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    message,
    duration
  };
  if (toastListeners.size === 0) {
    console.info(`[${type.toUpperCase()}] ${message}`);
    return;
  }
  toastListeners.forEach(fn => fn(item));
}

export const notify = {
  success: (message: string, duration?: number) => emitToast('success', message, duration),
  error: (message: string, duration?: number) => emitToast('error', message, duration ?? 5500),
  warning: (message: string, duration?: number) => emitToast('warning', message, duration ?? 5000),
  info: (message: string, duration?: number) => emitToast('info', message, duration),
  alert: (message: string, duration?: number) => emitToast(inferToastType(message), message, duration),
  confirm: (
    message: string,
    options?: {
      title?: string;
      confirmLabel?: string;
      cancelLabel?: string;
      danger?: boolean;
    }
  ): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      if (confirmListeners.size === 0) {
        resolve(window.confirm(message));
        return;
      }
      const lower = message.toLowerCase();
      const isDanger =
        options?.danger ??
        (lower.includes('hapus') || lower.includes('reset') || lower.includes('permanen') || lower.includes('delete'));
      const req: ConfirmRequest = {
        id: `confirm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: options?.title || (isDanger ? 'Konfirmasi Tindakan' : 'Konfirmasi'),
        message,
        confirmLabel: options?.confirmLabel || (isDanger ? 'Ya, Lanjutkan' : 'Ya, Setuju'),
        cancelLabel: options?.cancelLabel || 'Batal',
        danger: isDanger,
        resolve
      };
      confirmListeners.forEach(fn => fn(req));
    });
  },
  subscribeToast: (listener: ToastListener) => {
    toastListeners.add(listener);
    return () => {
      toastListeners.delete(listener);
    };
  },
  subscribeConfirm: (listener: ConfirmListener) => {
    confirmListeners.add(listener);
    return () => {
      confirmListeners.delete(listener);
    };
  },
  prompt: (
    message: string,
    defaultValue = '',
    options?: { title?: string; placeholder?: string; confirmLabel?: string; cancelLabel?: string }
  ): Promise<string | null> => {
    return new Promise<string | null>((resolve) => {
      if (promptListeners.size === 0) {
        resolve(window.prompt(message, defaultValue));
        return;
      }
      const req: PromptRequest = {
        id: `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: options?.title || 'Input Diperlukan',
        message,
        defaultValue,
        placeholder: options?.placeholder || 'Ketik jawaban di sini...',
        confirmLabel: options?.confirmLabel || 'Simpan',
        cancelLabel: options?.cancelLabel || 'Batal',
        resolve
      };
      promptListeners.forEach(fn => fn(req));
    });
  },
  subscribePrompt: (listener: PromptListener) => {
    promptListeners.add(listener);
    return () => {
      promptListeners.delete(listener);
    };
  }
};
