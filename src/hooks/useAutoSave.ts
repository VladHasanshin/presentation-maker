import { savePresentation } from '@/services/presentation.js';
import { useAppDispatch } from '@/store/hooks.js';
import { setPresentation } from '@/store/slices/presentationSlice.js';
import type { Presentation } from '@/types/presentation.js';
import { useEffect, useRef, useState } from 'react';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null)
    const lastPresentationRef = useRef('');
    
    useEffect(() => {
        if (!presentation) return;

        const current = JSON.stringify(presentation);
        if (current === lastPresentationRef.current) return;

        setStatus('saving');

        if (timerRef.current) clearTimeout(timerRef.current);

        timerRef.current = window.setTimeout( async () => {
            try {
                const saved = await savePresentation(presentation);
                lastPresentationRef.current = JSON.stringify(saved);
                if (saved.id !== presentation.id) dispatch(setPresentation(saved))
                setStatus('saved')
            } catch {
                setStatus('error');
            }
        }, 2000);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        }

    }, [presentation, dispatch]);

    return { status };
}

export { useAutoSave };
export type { SaveStatus };