import styles from './Button.module.css';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'medium' | 'small';

interface ButtonProps {
    text: string;
    className?: string;
    title?: string;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    variant?: ButtonVariant;
    size?: ButtonSize;
    onClick?: () => void;
}

function Button({ text, className, title, disabled = false, type = 'button', variant = 'secondary', size = 'medium', onClick }: ButtonProps) {
    return (
        <button
            type={type}
            title={title}
            aria-label={title}
            className={`${styles.button} ${styles[variant]} ${size === 'small' ? styles.small : ''} ${className ?? ''}`}
            onClick={onClick}
            disabled={disabled}
        >
            {text}
        </button>
    );
}

export { Button };
export type { ButtonVariant };
