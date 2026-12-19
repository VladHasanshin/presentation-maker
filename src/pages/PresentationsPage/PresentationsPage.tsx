import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { deletePresentation, getPresentations, savePresentation } from '@/services/presentation.js';
import { logout } from '@/services/auth.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';
import { useApiError } from '@/hooks/useApiError';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { ImportButton } from '@/components/ImportButton/ImportButton.js';
import { generateId } from '@/functions/generateId';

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
        getPresentations()
            .then(setPresentations)
            .catch((e: unknown) => {
                const message = handleError(e, {
                    fallback: 'Не удалось загрузить презентации',
                    mode: 'inline'
                });
                if (message) setError(message);
            })
            .finally(() => setLoading(false));
    }, [handleError]);

    async function handleDelete(id: string) {
        setDeletingId(id);
        try {
            await deletePresentation(id);
            setPresentations((prev) => prev.filter((p) => p.id !== id));
            dispatch(showToast({ message: 'Презентация удалена', type: 'success' }));
        } catch (e) {
            handleError(e, { fallback: 'Не удалось удалить' });
        } finally {
            setDeletingId(null);
        }
    }

    async function handleImport(imported: Presentation): Promise<void> {
        try {
            const saved = await savePresentation({ ...imported, id: generateId() });
            setPresentations(prev => [saved, ...prev]);
            dispatch(showToast({ message: `Загружено: ${saved.name}`, type: 'success' }));
        } catch (e) {
            handleError(e, { fallback: 'Не удалось импортировать презентацию' });
        }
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
                        {presentations.map((presentation) => (
                            <li key={presentation.id} className={styles.card}>
                                <Link className={styles.cardTitle} to={`/editor/${presentation.id}`}>
                                    {presentation.name}
                                </Link>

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
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}

export { PresentationsPage };
