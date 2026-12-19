import { useAppDispatch } from "@/store/hooks";
import { getPresentation } from "@/store/selectors"
import { useSelector } from "react-redux";
import styles from "./ExportButton.module.css";
import { validatePresentation } from "@/utils/validate";
import { showToast } from "@/store/slices/uiSlice";

function ExportButton() {
    const presentation = useSelector(getPresentation);
    const dispatch = useAppDispatch();

    const handleExport = (): void => {
        if (!presentation) return;

        const validPresentation = validatePresentation(presentation);
        if (!validPresentation.ok) {
            const errorList = validPresentation.errors.join('\n');
            dispatch(showToast({ message: `Экспорт невозможен: \n${errorList}`, type: 'error' }))
            return;
        }
        
        let url: string | null = null;

        try {
            const jsonString = JSON.stringify(presentation, null, 2)
            const blob = new Blob([jsonString], { type: 'application/json' });
            url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `${presentation.name || 'presentation'}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            dispatch(showToast({ message: 'Презентация сохранена в файл', type: 'success' }));
        } catch {
            dispatch(showToast({ message: 'Ошибка при сохранении файла', type: 'error' }));
        } finally {
            if (url) URL.revokeObjectURL(url);
        }
    }

    return (
        <button
            type="button"
            className={styles.exportButton}
            onClick={handleExport}
            title="Скачать JSON"
        >
            ↓ JSON
        </button>
    )
}

export { ExportButton }