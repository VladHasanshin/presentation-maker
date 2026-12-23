import type { Presentation } from '@/types/presentation.js';
import { useState, useEffect } from 'react';
import { SlidePreview } from '../Slides/SlidePreview/SlidePreview.js';
import { Button } from '../UI/Button/Button.js';
import { useFitScale } from '@/hooks/useFitScale.js';
import styles from './PreviewOverlay.module.css';

interface PreviewOverlayProps {
    presentation: Presentation;
    initialSlideId?: string | null;
    onClose: () => void;
}

function PreviewOverlay({ presentation, initialSlideId, onClose }: PreviewOverlayProps) {
    const slidesCount = presentation.slides.length;
    const lastIndex = Math.max(slidesCount - 1, 0);

    const [index, setIndex] = useState(() => {
        const initialIndex = presentation.slides.findIndex((slide) => slide.id === initialSlideId);
        return initialIndex === -1 ? 0 : initialIndex;
    });

    const { ref, scale } = useFitScale();

    function handlePrev() {
        setIndex((i) => Math.max(i - 1, 0));
    }

    function handleNext() {
        setIndex((i) => Math.min(i + 1, lastIndex));
    }

    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent): void {
            if (e.key === 'ArrowRight') {
                setIndex((i) => Math.min(i + 1, lastIndex));
            } else if (e.key === 'ArrowLeft') {
                setIndex((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Escape') {
                onClose();
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lastIndex, onClose]);

    const currentSlide = presentation.slides[index];

    return (
        <div className={styles.overlay}>
            <div className={styles.top}>
                <div className={styles.nav}>
                    <Button text="Назад" onClick={handlePrev} disabled={index === 0} />
                    <span className={styles.counter}>
                        {slidesCount ? index + 1 : 0} / {slidesCount}
                    </span>
                    <Button text="Далее" onClick={handleNext} disabled={index === lastIndex} />
                </div>
                <Button text="Закрыть" onClick={onClose} />
            </div>
            <div className={styles.stage} ref={ref}>
                {currentSlide
                    ? <SlidePreview slide={currentSlide} scale={scale} />
                    : <p>Нет слайдов</p>
                }
            </div>
        </div>
    );
}

export { PreviewOverlay };
