import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { logout } from '@/services/auth.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';
import { useApiError } from '@/hooks/useApiError';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { ImportButton } from '@/components/ImportButton/ImportButton.js';
import { generateId } from '@/functions/generateId';
import { fetchPresentations, removePresentation, savePresentationAsync } from '@/store/slices/serverSlice';
import { clearHistory } from '@/store/slices/historySlice.js';
import { SlideThumbnail } from '@/components/SlideThumbnail/SlideThumbnail.js';

function PresentationsPage() {
    const navigate = useNavigate();
    const handleError = useApiError();
    const dispatch = useAppDispatch();
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    function handleLogout(): void {
        logout();
        navigate('/login', { replace: true });
    }

    useEffect(() => {
        dispatch(fetchPresentations()).then((action) => {
            if (fetchPresentations.fulfilled.match(action)) {
                setPresentations(action.payload);
            }
            if (fetchPresentations.rejected.match(action)) {
                const message = handleError(action.error, {
                    fallback: 'Не удалось загрузить презентации',
                    mode: 'inline'
                });
                if (message) setError(message);
            }
        })
        .finally(() => setLoading(false));
    }, [dispatch, handleError]);

    function handleDelete(id: string) {
        setDeletingId(id);
        dispatch(removePresentation(id)).then((action) => {
            if (removePresentation.fulfilled.match(action)) {
                setPresentations((prev) => prev.filter((p) => p.id !== id));
                dispatch(clearHistory());
                dispatch(showToast({ message: 'Презентация удалена', type: 'success' }));
            }
            if (removePresentation.rejected.match(action)) {
                handleError(action.error, { fallback: 'Не удалось удалить' });
            }
        })
        .finally(() => setDeletingId(null));
    }

    function handleImport(imported: Presentation): Promise<void> {
        return dispatch(savePresentationAsync({ ...imported, id: generateId() })).then((action) => {
            if (savePresentationAsync.fulfilled.match(action)) {
                setPresentations(prev => [action.payload, ...prev]);
                dispatch(showToast({ message: `Загружено: ${action.payload.name}`, type: 'success' }));
            }
            if (savePresentationAsync.rejected.match(action)) {
                handleError(action.error, { fallback: 'Не удалось импортировать презентацию' });
            }
        });
    }

    if (loading) {
        return <div className={styles.state}>Загрузка...</div>;
    }

    return (
        <div className={styles.page}>
            <header className={styles.appHeader}>
                <span className={styles.appName}>Конструктор презентаций</span>
                <div className={styles.appActions}>
                    <Button text="Выйти из аккаунта" onClick={handleLogout} />
                    <ImportButton onImport={handleImport}/>
                    <Link className={styles.create} to="/editor">Создать новую</Link>
                </div>
            </header>

            <main className={styles.content}>
                <h1 className={styles.title}>Мои презентации</h1>

                {error && <p className={styles.error}>{error}</p>}

                {presentations.length === 0 ? (
                    <p className={styles.state}>Пока нет презентаций</p>
                ) : (
                    <ul className={styles.grid}>
                        {presentations.map((presentation) => {
                            const activeSlide =
                                presentation.slides.find((slide) => slide.id === presentation.activeSlide)
                                ?? presentation.slides[0];

                            return (
                                <li key={presentation.id} className={styles.card}>
                                    <Link className={styles.cardTitle} to={`/editor/${presentation.id}`}>
                                        {presentation.name}
                                    </Link>

                                    {activeSlide && (
                                        <Link to={`/editor/${presentation.id}`} className={styles.preview}>
                                            <SlideThumbnail slide={activeSlide} />
                                        </Link>
                                    )}

                                    <div className={styles.cardActions}>
                                        <Link className={styles.view} to={`/view/${presentation.id}`}>
                                            Просмотр
                                        </Link>
                                        <Button
                                            text={deletingId === presentation.id ? 'Удаление…' : 'Удалить'}
                                            variant="danger"
                                            size="small"
                                            disabled={deletingId !== null}
                                            onClick={() => handleDelete(presentation.id)}
                                        />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </main>
        </div>
    );
}

export { PresentationsPage };
