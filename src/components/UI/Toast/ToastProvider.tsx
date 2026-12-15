import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import styles from './Toast.module.css';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

type ShowToast = (message: string, type?: ToastType) => void;

const ToastContext = createContext<ShowToast>(() => {});

function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const nextIdRef = useRef(0);

    const remove = useCallback((id: number) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const show = useCallback<ShowToast>((message, type = 'info') => {
        const id = nextIdRef.current + 1;
        nextIdRef.current = id;

        setToasts((prev) => [...prev, { id, message, type }]);
        window.setTimeout(() => remove(id), 3200);
    }, [remove]);

    return (
        <ToastContext.Provider value={show}>
            {children}
            <div className={styles.container} aria-live="polite">
                {toasts.map((toast) => (
                    <div key={toast.id} className={`${styles.toast} ${styles[toast.type]}`}>
                        <span className={styles.dot} />
                        <span className={styles.message}>{toast.message}</span>
                        <button
                            type="button"
                            className={styles.close}
                            aria-label="Закрыть уведомление"
                            onClick={() => remove(toast.id)}
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function useToast(): ShowToast {
    return useContext(ToastContext);
}

export { ToastProvider, useToast };
