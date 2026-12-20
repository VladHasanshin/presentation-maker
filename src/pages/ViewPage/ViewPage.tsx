import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PreviewOverlay } from '@/components/Preview/PreviewOverlay.js';
import { useApiError } from '@/hooks/useApiError.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './ViewPage.module.css';
import { fetchPresentation } from '@/store/slices/serverSlice';
import { useAppDispatch } from '@/store/hooks';

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const handleError = useApiError();

    useEffect(() => {
        if (!id) return;

        dispatch(fetchPresentation(id)).then((action) => {
            if (fetchPresentation.fulfilled.match(action)) {
                setPresentation(action.payload);
            }
            if (fetchPresentation.rejected.match(action)) {
                const message = handleError(action.error, {
                    fallback: 'Не удалось загрузить презентацию',
                    mode: 'inline'
                });
                if (message) setError(message);
            }
        })
    }, [id, dispatch, handleError]);

    if (error) {
        return <div className={styles.state}>{error}</div>;
    }

    if (!presentation) {
        return <div className={styles.state}>Загрузка...</div>;
    }

    return (
        <PreviewOverlay
            presentation={presentation}
            onClose={() => navigate('/')}
        />
    );
}

export { ViewPage };
