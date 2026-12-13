import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { deletePresentation, getPresentations } from '@/services/presentation.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';

function PresentationsPage() {
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPresentations()
            .then(setPresentations)
            .catch((e: Error) => setError(e.message))
            .finally(() => setLoading(false));
    }, []);

    async function handleDelete(id: string) {
        try {
            await deletePresentation(id);
            setPresentations((prev) => prev.filter((p) => p.id !== id));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Не удалось удалить');
        }
    }

    if (loading) {
        return <div className={styles.state}>Загрузка...</div>;
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <h1>Мои презентации</h1>
                <Link className={styles.create} to="/editor">Создать новую</Link>
            </header>

            {error && <p className={styles.error}>{error}</p>}

            {presentations.length === 0 ? (
                <p className={styles.state}>Пока нет презентаций</p>
            ) : (
                <ul className={styles.list}>
                    {presentations.map((p) => (
                        <li key={p.id} className={styles.card}>
                            <Link className={styles.name} to={`/editor/${p.id}`}>
                                {p.name}
                            </Link>
                            <div className={styles.action}>
                                <Link className={styles.view} to={`/view/${p.id}`}>
                                    Просмотр
                                </Link>
                                <Button
                                    text="Удалить"
                                    className={styles.delete}
                                    onClick={() => handleDelete(p.id)}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export { PresentationsPage };
