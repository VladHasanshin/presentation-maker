import { ChangeEvent, useCallback, useRef } from 'react';
import { useAppDispatch } from '@/store/hooks.js';
import {
    addSlide,
    updatePresentationName,
    addTextObject,
    addImageObject
} from '@/store/slices/presentationSlice.js';
import { Button } from '../UI/Button/Button.js';
import { Dropdown } from '../UI/Dropdown/Dropdown.js';
import { TextInput } from '../UI/TextInput/TextInput.js';
import { createDefaultTextObject, createDefaultImageObject } from '@/functions/objects.js';
import styles from './Toolbar.module.css';
import { useSelector } from 'react-redux';
import { getPresentation } from '@/store/selectors.js';
import { useNavigate } from 'react-router-dom';
import { logout } from '@/services/auth.js';
import type { SaveStatus } from '@/hooks/useAutoSave.js';

const SAVE_STATUS_TEXT: Record<SaveStatus, string> = {
    idle: '',
    saving: 'Сохранение…',
    saved: 'Сохранено',
    error: 'Ошибка сохранения'
};

const SAVE_STATUS_CLASS: Record<SaveStatus, string> = {
    idle: '',
    saving: styles.saveStatusSaving,
    saved: styles.saveStatusSaved,
    error: styles.saveStatusError
};

interface ToolbarProps {
    canUndo: boolean;
    canRedo: boolean;
    saveStatus: SaveStatus;
    onPreview: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onExportPdf: () => void;
}

function Toolbar({ canUndo, canRedo, saveStatus, onPreview, onUndo, onRedo, onExportPdf }: ToolbarProps) {
    const navigate = useNavigate();
    const presentation = useSelector(getPresentation);
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const activeSlideId = presentation?.activeSlide;

    function handleLogout(): void {
        logout();
        navigate('/login', { replace: true });
    }

    function handleLeave(): void {
        navigate('/');
    }

    function handleAddImage(): void {
        if (!activeSlideId) {
            alert('Сначала выберите слайд');
            return;
        }
        fileInputRef.current?.click();
    }

    function handleAddText(): void {
        if (!activeSlideId) {
            alert('Сначала выберите слайд');
            return;
        }
        dispatch(addTextObject(createDefaultTextObject()));
    }

    const handleFileChange = useCallback((e: ChangeEvent<HTMLInputElement>): void => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        const file = e.target.files?.[0];

        if (!file || !activeSlideId) {
            return;
        }

        if (!allowedTypes.includes(file.type)) {
            alert('Разрешимые форматы изображений: JPEG, PNG, WEBP');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                dispatch(addImageObject(createDefaultImageObject(reader.result)));
            }
        };
        reader.readAsDataURL(file);

        e.target.value = '';
    }, [activeSlideId, dispatch]);

    if (!presentation) return null;

    return (
        <div className={styles.toolbar}>
            <div className={styles.group}>
                <Button text="← К презентациям" variant="ghost" onClick={handleLeave} />
                <TextInput
                    type="text"
                    value={presentation.name}
                    placeholder="Презентация"
                    className={styles.titleInput}
                    onChange={(name) => dispatch(updatePresentationName(name))}
                />
            </div>

            <span className={styles.divider} />

            <div className={styles.group}>
                <Button text="Отменить" variant="ghost" onClick={onUndo} disabled={!canUndo} />
                <Button text="Повторить" variant="ghost" onClick={onRedo} disabled={!canRedo} />
            </div>

            <span className={styles.divider} />

            <div className={styles.group}>
                <Button
                    text="Добавить слайд"
                    variant="primary"
                    onClick={() => dispatch(addSlide({}))}
                />
                <Dropdown
                    text="Вставить"
                    items={[
                        { label: 'Добавить изображение', onClick: handleAddImage },
                        { label: 'Добавить текст', onClick: handleAddText }
                    ]}
                />
            </div>

            <span className={styles.spacer} />

            {saveStatus !== 'idle' && (
                <span className={`${styles.saveStatus} ${SAVE_STATUS_CLASS[saveStatus]}`}>
                    <span className={styles.saveDot} />
                    {SAVE_STATUS_TEXT[saveStatus]}
                </span>
            )}

            <div className={styles.group}>
                <Button text="Экспорт PDF" onClick={onExportPdf} />
                <Button text="Просмотр" variant="primary" onClick={onPreview} />
                <Dropdown
                    text="Аккаунт"
                    align="right"
                    items={[
                        { label: 'Выйти из аккаунта', onClick: handleLogout, danger: true }
                    ]}
                />
            </div>

            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className={styles.hidden}
                onChange={handleFileChange}
            />
        </div>
    );
}

export { Toolbar };
