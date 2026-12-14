import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  action?: { label: string; onAction: () => void } | undefined;
}

interface ToastState {
  toasts: Toast[];
  show: (
    message: string,
    options?: { tone?: ToastTone; action?: Toast['action'] },
  ) => number;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  show: (message, options = {}) => {
    const id = nextId++;
    set((state) => ({
      toasts: [
        ...state.toasts.slice(-2),
        { id, message, tone: options.tone ?? 'info', action: options.action },
      ],
    }));
    return id;
  },
  dismiss: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));

export const toast = {
  info: (message: string, action?: Toast['action']) =>
    useToastStore.getState().show(message, { tone: 'info', action }),
  success: (message: string, action?: Toast['action']) =>
    useToastStore.getState().show(message, { tone: 'success', action }),
  error: (message: string, action?: Toast['action']) =>
    useToastStore.getState().show(message, { tone: 'error', action }),
};
