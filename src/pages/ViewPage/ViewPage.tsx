import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PreviewOverlay } from '@/components/Preview/PreviewOverlay.js';
import { Button } from '@/components/UI/Button/Button.js';
import { getPresentation } from '@/services/presentation.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './ViewPage.module.css';

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const load = useCallback(() => {
        if (!id) return;
        setError(null);
        setPresentation(null);

        getPresentation(id)
            .then(setPresentation)
            .catch((e: Error) => setError(e.message));
    }, [id]);

    useEffect(() => {
        load();
    }, [load]);

    if (error) {
        return (
            <div className={styles.state}>
                <p>{error}</p>
                <Button text="Повторить" variant="primary" onClick={load} />
            </div>
        );
    }

    if (!presentation) {
        return <div className={styles.state}>Загрузка…</div>;
    }

    return (
        <PreviewOverlay
            presentation={presentation}
            onClose={() => navigate('/')}
        />
    );
}

export { ViewPage };
