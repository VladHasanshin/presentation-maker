import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonVariant } from '../Button/Button.js';
import styles from './Dropdown.module.css';

interface DropdownItem {
    label: string;
    onClick: () => void;
    danger?: boolean;
}

interface DropdownProps {
    text: string;
    items: DropdownItem[];
    variant?: ButtonVariant;
    align?: 'left' | 'right';
}

function Dropdown({ text, items, variant = 'secondary', align = 'left' }: DropdownProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') setOpen(false);
        }

        document.addEventListener('mousedown', handleClick);
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClick);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    return (
        <div className={styles.dropdown} ref={ref}>
            <Button
                text={text}
                variant={variant}
                onClick={() => setOpen((value) => !value)}
            />
            {open && (
                <div className={`${styles.menu} ${align === 'right' ? styles.menuRight : ''}`}>
                    {items.map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            className={`${styles.item} ${item.danger ? styles.itemDanger : ''}`}
                            onClick={() => {
                                setOpen(false);
                                item.onClick();
                            }}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export { Dropdown };
