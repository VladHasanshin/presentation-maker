import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/UI/Button/Button.js';
import { deletePresentation, getPresentations } from '@/services/presentation.js';
import { logout } from '@/services/auth.js';
import type { Presentation } from '@/types/presentation.js';
import styles from './PresentationsPage.module.css';

function PresentationsPage() {
    const navigate = useNavigate();
    const [presentations, setPresentations] = useState<Presentation[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    function handleLogout(): void {
        logout();
        navigate('/login', { replace: true });
    }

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
            <header className={styles.appHeader}>
                <span className={styles.appName}>Конструктор презентаций</span>
                <div className={styles.appActions}>
                    <Button text="Выйти из аккаунта" onClick={handleLogout} />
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
                                        text="Удалить"
                                        variant="danger"
                                        size="small"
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
