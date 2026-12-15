import { useEffect, useRef } from 'react';
import styles from './TextInput.module.css';

interface TextInputProps {
    value: string;
    placeholder?: string;
    type?: 'text' | 'color' | 'number' | 'textarea' | 'email' | 'password';
    className?: string;
    style?: React.CSSProperties;
    autoFocus?: boolean;
    error?: boolean;
    onChange?: (value: string) => void;
    onBlur?: () => void;
}

function TextInput({
    value,
    placeholder,
    type,
    className,
    style,
    autoFocus = false,
    error = false,
    onChange,
    onBlur
}: TextInputProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (type !== 'textarea') return;
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }, [value, type]);

    const classes = `${styles.input} ${error ? styles.inputError : ''} ${className ?? ''}`;

    if (type === 'textarea') {
        return (
            <textarea
                ref={textareaRef}
                className={classes}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange?.(e.target.value)}
                onBlur={onBlur}
                style={style}
                autoFocus={autoFocus}
            />
        );
    }

    return (
        <input
            type={type}
            className={classes}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange?.(e.target.value)}
            onBlur={onBlur}
            style={style}
            autoFocus={autoFocus}
        />
    );
}

export { TextInput };
