import { ChangeEvent, useCallback, useRef } from 'react';
import { useAppDispatch } from '@/store/hooks.js';
import {
    addSlide,
    updatePresentationName,
    addTextObject,
    addImageObject
} from '@/store/slices/presentationSlice.js';
import { Button } from '../UI/Button/Button.js';
import { TextInput } from '../UI/TextInput/TextInput.js';
import { createDefaultTextObject, createDefaultImageObject } from '@/functions/objects.js';
import styles from './Toolbar.module.css';
import { useSelector } from 'react-redux';
import { getActiveSlideId, getHasPresentation, getPresentationName } from '@/store/selectors.js';
import { useNavigate } from 'react-router-dom';
import { useHistoryUI } from '@/hooks/useHistoryUI.js';
import { setPreviewMode } from '@/store/slices/uiSlice.js';
import type { SaveStatus } from '@/hooks/useAutoSave.js';
import { ExportButton } from '@/components/ExportButton/ExportButton.js';
import { ImportButton } from '@/components/ImportButton/ImportButton.js';

const SAVE_STATUS_TEXT: Record<SaveStatus, string> = {
    idle: 'Готово',
    saving: 'Сохранение…',
    saved: 'Сохранено',
    error: 'Ошибка сохранения'
};

const SAVE_STATUS_CLASS: Record<SaveStatus, string> = {
    idle: styles.saveStatusIdle,
    saving: styles.saveStatusSaving,
    saved: styles.saveStatusSaved,
    error: styles.saveStatusError
};

interface ToolbarProps {
    saveStatus: SaveStatus;
    onExportPdf: () => void;
    onRetrySave: () => void;
}

function Toolbar({ saveStatus, onExportPdf, onRetrySave }: ToolbarProps) {
    const navigate = useNavigate();
    const hasPresentation = useSelector(getHasPresentation);
    const name = useSelector(getPresentationName);
    const activeSlideId = useSelector(getActiveSlideId);
    const dispatch = useAppDispatch();
    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    if (!hasPresentation) return null;

    return (
        <div className={styles.toolbar}>
            <div className={styles.actions}>
                <div className={styles.group}>
                    <Button text="← К презентациям" variant="ghost" onClick={handleLeave} />
                    <TextInput
                        type="text"
                        value={name}
                        placeholder="Презентация"
                        className={styles.titleInput}
                        onChange={(name) => dispatch(updatePresentationName(name))}
                    />
                </div>

                <span className={styles.divider} />

                <div className={styles.group}>
                    <Button
                        text="↶"
                        title="Отменить"
                        variant="ghost"
                        className={styles.iconButton}
                        onClick={onUndo}
                        disabled={!canUndo}
                    />
                    <Button
                        text="↷"
                        title="Вернуть"
                        variant="ghost"
                        className={styles.iconButton}
                        onClick={onRedo}
                        disabled={!canRedo}
                    />
                </div>

                <span className={styles.divider} />

                <div className={styles.group}>
                    <Button
                        text="Добавить слайд"
                        variant="primary"
                        onClick={() => dispatch(addSlide({}))}
                    />
                    <Button text="Добавить изображение" onClick={handleAddImage} />
                    <Button text="Добавить текст" onClick={handleAddText} />
                </div>

                <span className={styles.spacer} />

                <div className={styles.group}>
                    <ExportButton />
                    <ImportButton />
                    <Button text="Экспорт PDF" onClick={onExportPdf} />
                    <Button text="Просмотр" variant="primary" onClick={() => dispatch(setPreviewMode(true))} />
                </div>
            </div>

            <div className={styles.statusGroup}>
                <span className={`${styles.saveStatus} ${SAVE_STATUS_CLASS[saveStatus]}`}>
                    <span className={styles.saveDot} />
                    {SAVE_STATUS_TEXT[saveStatus]}
                </span>
                {saveStatus === 'error' && (
                    <Button text="Повторить" size="small" onClick={onRetrySave} />
                )}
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
