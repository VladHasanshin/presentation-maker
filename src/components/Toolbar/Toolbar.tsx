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
import styles from './Toolbar.module.css'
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

interface ToolbarProps {
    canUndo: boolean;
    canRedo: boolean;
    saveStatus: SaveStatus;
    onPreview: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onExportPdf: () => void
}

function Toolbar({canUndo, canRedo, saveStatus, onPreview, onUndo, onRedo, onExportPdf}: ToolbarProps) {
    const navigate = useNavigate();
    const presentation = useSelector(getPresentation);
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const activeSlideId = presentation?.activeSlide;

    function handleLogout(): void {
        logout();
        navigate('/login', {replace: true})
    }

    function handleLeave(): void {
        navigate('/', {replace: true})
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
        }
        reader.readAsDataURL(file);

        e.target.value = '';
    }, [activeSlideId])

    if (!presentation) return null;
    return (
        <div className={styles.toolbar}>
            <Button
                text='← К презентациям'
                onClick={handleLeave}
            />
            <TextInput
                type='text'
                value={presentation.name}
                placeholder='Презентация'
                onChange={(name) => dispatch(updatePresentationName(name))}
                style={{ maxWidth: 180, minWidth: 100 }}
            />
            <Button
                text='↩ Отменить'
                onClick={onUndo}
                disabled={!canUndo}
            />
            <Button
                text='↪ Повторить'
                onClick={onRedo}
                disabled={!canRedo}
            />
            <Button
                text='Добавить слайд'
                onClick={() => dispatch(addSlide({}))}
            />
            <Button
                text='Добавить изображение'
                onClick={handleAddImage}
            />
            <Button 
                text = "Добавить текст" 
                onClick={handleAddText}
            />
            <span
                className={`${styles.saveStatus} ${saveStatus === 'error' ? styles.saveStatusError : ''}`}
            >
                {SAVE_STATUS_TEXT[saveStatus]}
            </span>
            <Button
                text='Экспорт PDF'
                onClick={onExportPdf}
            />
            <Button
                text='Просмотр'
                onClick={onPreview}
            />
            <Button
                text='Выйти из аккаунта'
                onClick={handleLogout}
            />
            <input 
                type="file" 
                ref={fileInputRef}
                accept='image/*'
                className={styles.hidden}
                onChange={handleFileChange}
            />
        </div>
    )
}

export {
    Toolbar
}