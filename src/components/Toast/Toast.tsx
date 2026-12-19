import { useEffect } from 'react';
import type { ToastType } from '@/store/slices/uiSlice.js';
import styles from './Toast.module.css';

interface ToastProps {
    id: string,
    message: string,
    type: ToastType,
    onClose: () => void
}

function Toast({id, message, type, onClose}: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [id, message, type, onClose]);

    return (
        <div className={styles.toast + ' ' + styles[type]}>
            {message}
        </div>
    );
}

export { Toast };