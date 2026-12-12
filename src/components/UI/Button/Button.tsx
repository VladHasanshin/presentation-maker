import styles from './Button.module.css';

interface ButtonProps {
    text: string;
    className?: string;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset'; 
    onClick?: () => void;
}

function Button({text, className, disabled = false, type = 'button', onClick}: ButtonProps) {
    return (
        <button type={type} className={`${styles.button} ${className ?? ''}`} onClick = {onClick} disabled={disabled}>
            {text}
        </button>
    );
}

export {
    Button
};