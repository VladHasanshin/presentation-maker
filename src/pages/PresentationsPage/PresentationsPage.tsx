import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { deletePresentation, getPresentations } from '@/services/presentation.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';

const SKELETON_CARDS = [1, 2, 3, 4, 5, 6];

function PresentationsPage() {
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const load = useCallback(() => {
        setLoading(true);
        setError('');

        getPresentations()
            .then(setPresentations)
            .catch((e: unknown) => {
                setError(e instanceof Error ? e.message : 'Не удалось загрузить презентации');
            })
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    async function handleDelete(id: string) {
        if (deletingId) return;

        setDeleteError('');
        setDeletingId(id);

        try {
            await deletePresentation(id);
            setPresentations((prev) => prev.filter((p) => p.id !== id));
        } catch (e) {
            setDeleteError(e instanceof Error ? e.message : 'Не удалось удалить презентацию');
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className={styles.page}>
            <header className={styles.appHeader}>
                <span className={styles.appName}>Конструктор презентаций</span>
                <Link className={styles.create} to="/editor">Создать новую</Link>
            </header>

            <main className={styles.content}>
                <h1 className={styles.title}>Мои презентации</h1>

                {deleteError && <p className={styles.actionError}>{deleteError}</p>}

                {loading && (
                    <div className={styles.grid}>
                        {SKELETON_CARDS.map((id) => (
                            <div key={id} className={styles.skeletonCard}>
                                <div className={styles.skeletonBody}>
                                    <div className={styles.skeletonLine} />
                                    <div className={styles.skeletonLineShort} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && error && (
                    <div className={styles.stateBlock}>
                        <h2>Не удалось загрузить презентации</h2>
                        <p>Проверьте подключение к интернету и попробуйте ещё раз</p>
                        <Button text="Повторить" variant="primary" onClick={load} />
                    </div>
                )}

                {!loading && !error && presentations.length === 0 && (
                    <div className={styles.stateBlock}>
                        <h2>У вас пока нет презентаций</h2>
                        <p>Создайте первую презентацию, чтобы начать работу</p>
                        <Link className={styles.create} to="/editor">Создать новую</Link>
                    </div>
                )}

                {!loading && !error && presentations.length > 0 && (
                    <ul className={styles.grid}>
                        {presentations.map((presentation) => (
                            <li key={presentation.id} className={styles.card}>
                                <Link
                                    className={styles.cardTitle}
                                    to={`/editor/${presentation.id}`}
                                >
                                    {presentation.name}
                                </Link>

                                <div className={styles.cardActions}>
                                    <Link
                                        className={styles.view}
                                        to={`/view/${presentation.id}`}
                                    >
                                        Просмотр
                                    </Link>
                                    <Button
                                        text={deletingId === presentation.id ? 'Удаление…' : 'Удалить'}
                                        variant="danger"
                                        size="small"
                                        disabled={deletingId === presentation.id}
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
