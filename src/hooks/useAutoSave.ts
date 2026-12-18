import { savePresentation, ConflictError } from '@/services/presentation.js';
import { useAppDispatch } from '@/store/hooks.js';
import { setPresentation, setVersion } from '@/store/slices/presentationSlice.js';
import type { Presentation } from '@/types/presentation.js';
import { useEffect, useRef, useState } from 'react';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'conflict';

function useAutoSave(presentation: Presentation | null, version: number | null) {
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState<SaveStatus>('idle');
    const timerRef = useRef<number | null>(null);
    const lastSavedRef = useRef('');
    const lastIdRef = useRef<string | null>(null);
    const savingRef = useRef(false);
    const conflictRef = useRef(false);
    const versionRef = useRef<number | null>(version);
    const latestRef = useRef(presentation);
    versionRef.current = version;
    latestRef.current = presentation;

    function clearTimer(): void {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = null;
    }

    function acceptServerState(saved: Presentation): void {
        clearTimer();
        conflictRef.current = false;
        lastSavedRef.current = JSON.stringify(saved);
        lastIdRef.current = saved.id;
        setStatus('idle');
    }

    async function saveLoop(): Promise<void> {
        if (savingRef.current || conflictRef.current) return;
        savingRef.current = true;
        setStatus('saving');

        try {
            while (!conflictRef.current) {
                const snapshot = latestRef.current;
                if (!snapshot || JSON.stringify(snapshot) === lastSavedRef.current) break;

                const saved = await savePresentation(snapshot, versionRef.current);
                versionRef.current = saved.version;
                dispatch(setVersion(saved.version));
                lastSavedRef.current = JSON.stringify(saved.presentation);
                lastIdRef.current = saved.presentation.id;

                if (saved.presentation.id !== snapshot.id) {
                    const next = { ...(latestRef.current ?? saved.presentation), id: saved.presentation.id };
                    latestRef.current = next;
                    dispatch(setPresentation(next));
                }
            }
            if (!conflictRef.current) setStatus('saved');
        } catch (error) {
            if (error instanceof ConflictError) {
                conflictRef.current = true;
                setStatus('conflict');
            } else {
                setStatus('error');
            }
        } finally {
            savingRef.current = false;
        }
    }

    useEffect(() => {
        if (!presentation) return;
        const current = JSON.stringify(presentation);

        if (lastIdRef.current !== presentation.id) {
            lastIdRef.current = presentation.id;
            if (versionRef.current !== null) {
                lastSavedRef.current = current;
                return;
            }
        }

        if (current === lastSavedRef.current || conflictRef.current) return;

        clearTimer();
        setStatus('saving');
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            void saveLoop();
        }, 2000);

        return clearTimer;
    }, [presentation, dispatch]);

    return { status, acceptServerState };
}

export { useAutoSave };
export type { SaveStatus };
