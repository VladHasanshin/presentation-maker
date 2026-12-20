import { savePresentationAsync } from '@/store/slices/serverSlice.js';
import { useApiError } from '@/hooks/useApiError.js';
import { useAppDispatch } from '@/store/hooks.js';
import { setPresentation } from '@/store/slices/presentationSlice.js';
import type { Presentation } from '@/types/presentation.js';
import { useEffect, useRef, useState } from 'react';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

function useServerSync(presentation: Presentation | null) {
    const dispatch = useAppDispatch();
    const handleError = useApiError();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null);
    const savedRef = useRef<Presentation | null>(null);
    const lastIdRef = useRef<string | null>(null);
    const savingRef = useRef(false);
    const latestRef = useRef(presentation);
    const errorNotifiedRef = useRef(false);
    latestRef.current = presentation;

    function clearTimer(): void {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null;
    }

    async function saveLoop(): Promise<void> {
        if (savingRef.current) return;
        savingRef.current = true;
        setStatus('saving');

        try {
            while (true) {
                const snapshot = latestRef.current;
                if (!snapshot || savedRef.current === snapshot) break;

                const saved = await dispatch(savePresentationAsync(snapshot)).unwrap();
                errorNotifiedRef.current = false;
                lastIdRef.current = saved.id;

                if (saved.id !== snapshot.id) {
                    const next = { ...(latestRef.current ?? snapshot), id: saved.id };
                    const savedCopy = latestRef.current === snapshot
                        ? next
                        : { ...snapshot, id: saved.id };

                    latestRef.current = next;
                    savedRef.current = savedCopy;
                    dispatch(setPresentation(next));
                } else {
                    savedRef.current = snapshot;
                }
            }
            setStatus('saved');
        } catch (error) {
            setStatus('error');
            if (!errorNotifiedRef.current) {
                errorNotifiedRef.current = true;
                handleError(error, { fallback: 'Не удалось сохранить презентацию' });
            }
        } finally {
            savingRef.current = false;
        }
    }

    function triggerSave(): void {
        clearTimer();
        void saveLoop();
    }

    useEffect(() => {
        if (!presentation) return;

        if (lastIdRef.current !== presentation.id) {
            lastIdRef.current = presentation.id;
            savedRef.current = presentation;
            return;
        }

        if (savedRef.current === presentation) return;

        clearTimer();
        setStatus('saving');
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            void saveLoop();
        }, 2000);

        return clearTimer;
    }, [presentation, dispatch]);

    return { status, triggerSave };
}

export { useServerSync };
export type { SaveStatus };
