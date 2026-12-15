import { savePresentation } from '@/services/presentation.js';
import { useAppDispatch } from '@/store/hooks.js';
import { setPresentation } from '@/store/slices/presentationSlice.js';
import type { Presentation } from '@/types/presentation.js';
import { useCallback, useEffect, useRef, useState } from 'react';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useAutoSave(presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null);
    const lastPresentationRef = useRef('');
    const pendingRef = useRef<Presentation | null>(null);

    const persist = useCallback(async (p: Presentation): Promise<boolean> => {
        pendingRef.current = null;

        try {
            const saved = await savePresentation(p);
            lastPresentationRef.current = JSON.stringify(saved);
            if (saved.id !== p.id) dispatch(setPresentation(saved));
            setStatus('saved');
            return true;
        } catch {
            setStatus('error');
            return false;
        }
    }, [dispatch]);

    useEffect(() => {
        if (!presentation) return;

        const current = JSON.stringify(presentation);
        if (current === lastPresentationRef.current) return;

        pendingRef.current = presentation;
        setStatus('saving');

        if (timerRef.current) clearTimeout(timerRef.current);

        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            void persist(presentation);
        }, 2000);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [presentation, persist]);

    async function flush(): Promise<boolean> {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        const pending = pendingRef.current;
        if (!pending) return true;

        return persist(pending);
    }

    return { status, flush };
}

export { useAutoSave };
export type { SaveStatus };
