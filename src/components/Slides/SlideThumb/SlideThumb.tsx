import { useFitScale } from '@/hooks/useFitScale.js';
import type { Slide } from '@/types/slide.js';
import { SlidePreview } from '../SlidePreview/SlidePreview.js';
import styles from './SlideThumb.module.css';

interface SlideThumbProps {
    slide: Slide;
}

function SlideThumb({ slide }: SlideThumbProps) {
    const { ref, scale } = useFitScale();

    return (
        <div ref={ref} className={styles.box}>
            <SlidePreview slide={slide} scale={scale} />
        </div>
    );
}

export { SlideThumb };
