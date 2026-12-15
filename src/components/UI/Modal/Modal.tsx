import { useEffect, type ReactNode } from 'react';
import styles from './Modal.module.css';

interface ModalProps {
    open: boolean;
    title: string;
    children?: ReactNode;
    footer?: ReactNode;
    onClose: () => void;
}

function Modal({ open, title, children, footer, onClose }: ModalProps) {
    useEffect(() => {
        if (!open) return;

        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') onClose();
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className={styles.overlay}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className={styles.modal} role="dialog" aria-modal="true" aria-label={title}>
                <h2 className={styles.title}>{title}</h2>
                <div className={styles.body}>{children}</div>
                {footer && <div className={styles.actions}>{footer}</div>}
            </div>
        </div>
    );
}

export { Modal };
