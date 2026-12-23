import { useEffect, useRef, useState } from 'react';
import type { Slide } from '@/types/slide.js';
import { SlidePreview } from '@/components/Slides/SlidePreview/SlidePreview.js';
import styles from './SlideThumbnail.module.css';

const SLIDE_WIDTH = 960;

function SlideThumbnail({ slide }: { slide: Slide }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0);

    useEffect(() => {
        const element = containerRef.current;
        if (!element) return;

        const updateScale = () => setScale(element.clientWidth / SLIDE_WIDTH);
        updateScale();

        const observer = new ResizeObserver(updateScale);
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return (
        <div ref={containerRef} className={styles.thumbnail}>
            <SlidePreview slide={slide} scale={scale} />
        </div>
    );
}

export { SlideThumbnail };
