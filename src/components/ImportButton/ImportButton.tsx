import { useCallback, useRef, type ChangeEvent } from 'react';
import { useAppDispatch } from '@/store/hooks.js';
import { loadPresentation } from '@/store/slices/historySlice.js';
import { showToast } from '@/store/slices/uiSlice.js';
import { validatePresentation } from '@/utils/validate.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './ImportButton.module.css';

interface ImportButtonProps {
    onImport?: (presentation: Presentation) => Promise<void> | void;
}

function ImportButton({ onImport }: ImportButtonProps) {
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = useCallback(async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        
        try {
            const text = await file.text();
            let parsed: unknown;

            try {
                parsed = JSON.parse(text);
            } catch {
                dispatch(showToast({ message: 'Файл не является валидным JSON', type: 'error' }));
                return;
            }

            const validation = validatePresentation(parsed);
            if (!validation.ok) {
                dispatch(showToast({ message: `Невалидная структура:\n${validation.errors.join('\n')}`, type: 'error' }));
                return;
            }
            if (onImport) {
                await onImport(validation.data);
            } else {
                dispatch(loadPresentation(validation.data));
                dispatch(showToast({ message: `Загружено: ${validation.data.name}`, type: 'success' }));
            }
        } catch {
            dispatch(showToast({ message: 'Ошибка при загрузке файла', type: 'error' }));
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    }, [dispatch, onImport]);

    return (
        <>
            <input
                ref={fileInputRef}
                className={styles.hidden}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
            />
            <button
                type="button"
                className={styles.importButton}
                onClick={() => fileInputRef.current?.click()}
                title="Загрузить JSON"
            >
                ↑ JSON
            </button>
        </>
    )
}

export { ImportButton }