import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PreviewOverlay } from '@/components/Preview/PreviewOverlay.js';
import { getPresentation } from '@/services/presentation.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './ViewPage.module.css';

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!id) return;

        getPresentation(id)
            .then((loaded) => setPresentation(loaded.presentation))
            .catch((e: Error) => setError(e.message));
    }, [id]);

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
