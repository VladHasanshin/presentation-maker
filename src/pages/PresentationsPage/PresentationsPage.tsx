import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { Modal } from '@/components/UI/Modal/Modal.js';
import { useToast } from '@/components/UI/Toast/ToastProvider.js';
import { SlideThumb } from '@/components/Slides/SlideThumb/SlideThumb.js';
import { deletePresentation, getPresentations } from '@/services/presentation.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';

const SKELETON_CARDS = [1, 2, 3, 4, 5, 6];

function formatDate(value?: string): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(date);
}

function PresentationsPage() {
    const showToast = useToast();
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [pendingDelete, setPendingDelete] = useState<Presentation | null>(null);
    const [deleting, setDeleting] = useState(false);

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

    async function handleConfirmDelete() {
        if (!pendingDelete || deleting) return;

        setDeleting(true);
        try {
            await deletePresentation(pendingDelete.id);
            setPresentations((prev) => prev.filter((p) => p.id !== pendingDelete.id));
            showToast('Презентация удалена', 'success');
            setPendingDelete(null);
        } catch (e) {
            showToast(
                e instanceof Error ? e.message : 'Не удалось удалить презентацию',
                'error'
            );
        } finally {
            setDeleting(false);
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

                {loading && (
                    <div className={styles.grid}>
                        {SKELETON_CARDS.map((id) => (
                            <div key={id} className={styles.skeletonCard}>
                                <div className={styles.skeletonPreview} />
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
                                    className={styles.cardPreview}
                                    to={`/editor/${presentation.id}`}
                                >
                                    {presentation.slides[0] ? (
                                        <SlideThumb slide={presentation.slides[0]} />
                                    ) : (
                                        <span className={styles.noPreview}>Нет слайдов</span>
                                    )}
                                </Link>

                                <div className={styles.cardContent}>
                                    <div className={styles.cardInfo}>
                                        <Link
                                            className={styles.cardTitle}
                                            to={`/editor/${presentation.id}`}
                                        >
                                            {presentation.name}
                                        </Link>
                                        {presentation.updatedAt && (
                                            <span className={styles.cardDate}>
                                                Обновлено: {formatDate(presentation.updatedAt)}
                                            </span>
                                        )}
                                    </div>

                                    <div className={styles.cardActions}>
                                        <Link
                                            className={styles.view}
                                            to={`/view/${presentation.id}`}
                                        >
                                            Просмотр
                                        </Link>
                                        <Button
                                            text="Удалить"
                                            variant="danger"
                                            size="small"
                                            onClick={() => setPendingDelete(presentation)}
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            <Modal
                open={Boolean(pendingDelete)}
                title="Удалить презентацию?"
                onClose={() => {
                    if (!deleting) setPendingDelete(null);
                }}
                footer={
                    <>
                        <Button
                            text="Отмена"
                            onClick={() => setPendingDelete(null)}
                            disabled={deleting}
                        />
                        <Button
                            text={deleting ? 'Удаление…' : 'Удалить'}
                            variant="danger"
                            onClick={handleConfirmDelete}
                            disabled={deleting}
                        />
                    </>
                }
            >
                <p>Вы действительно хотите удалить эту презентацию? Это действие нельзя отменить.</p>
            </Modal>
        </div>
    );
}

export { PresentationsPage };
