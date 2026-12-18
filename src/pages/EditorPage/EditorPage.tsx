import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Toolbar } from '@/components/Toolbar/Toolbar.js';
import { SlideList } from '@/components/Slides/SlideList/SlideList.js';
import { SlidePreview } from '@/components/Slides/SlidePreview/SlidePreview.js';
import { Workspace } from '@/components/Workspace/Workspace.js';
import { PreviewOverlay } from '@/components/Preview/PreviewOverlay.js';
import { useHistoryUI } from '@/hooks/useHistoryUI.js';
import { usePdfExport } from '@/hooks/usePdfExport.js';
import { useAutoSave } from '@/hooks/useAutoSave.js';
import { setPreviewMode } from '@/store/slices/uiSlice.js';
import { setPresentation, setVersion } from '@/store/slices/presentationSlice.js';
import { useAppDispatch } from '@/store/hooks.js';
import { getPresentation, getPresentationVersion, getPreview } from '@/store/selectors.js';
import { getPresentation as fetchPresentation, savePresentation } from '@/services/presentation.js';
import styles from './EditorPage.module.css';
import { useNavigate, useParams } from 'react-router-dom';
import { loadPresentation } from '@/store/slices/historySlice.js';
import { createPresentation } from '@/functions/presentation.js'
import { Button } from '@/components/UI/Button/Button.js';

function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const presentation = useSelector(getPresentation);
  const version = useSelector(getPresentationVersion);
  const isPreviewMode = useSelector(getPreview);
  const { onUndo, onRedo } = useHistoryUI();
  const { exportToPdf, exportTarget, slideRefs } = usePdfExport();
  const { status: saveStatus, acceptServerState } = useAutoSave(presentation, version);

  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');
  const [conflictError, setConflictError] = useState('');

  async function handleReloadLatest(): Promise<void> {
    if (!id) return;
    try {
      const loaded = await fetchPresentation(id);
      acceptServerState(loaded.presentation);
      dispatch(loadPresentation(loaded.presentation, loaded.version));
      setConflictError('');
    } catch (e) {
      setConflictError(e instanceof Error ? e.message : 'Не удалось загрузить актуальную версию');
    }
  }

  async function handleSaveAsCopy(): Promise<void> {
    if (!presentation) return;

    try {
      const saved = await savePresentation(presentation, null);
      acceptServerState(saved.presentation);
      dispatch(setPresentation(saved.presentation));
      dispatch(setVersion(saved.version));
      setConflictError('');
      navigate(`/editor/${saved.presentation.id}`, { replace: true });
    } catch (e) {
      setConflictError(e instanceof Error ? e.message : 'Не удалось сохранить копию');
    }
  }

  useEffect(() => {
    if (!id) {
      dispatch(loadPresentation(createPresentation('Новая презентация'), null))
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');

    fetchPresentation(id)
      .then((loaded) => {
        if (!cancelled) dispatch(loadPresentation(loaded.presentation, loaded.version));
      })
      .catch((e: Error) => {
        if (!cancelled) setLoadError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      })

    return () => {
      cancelled = true;
    }  
  }, [id, dispatch])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const element = document.activeElement;
      if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement ||
        (element as HTMLElement).isContentEditable === true
      ) {
        return;
      }

      if (e.ctrlKey && e.code === 'KeyZ') {
        e.preventDefault();
        onUndo();
        return;
      }

      if (e.ctrlKey && e.code === 'KeyY') {
        e.preventDefault();
        onRedo();
        return;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onUndo, onRedo]);

  if (loadError) {
    return <div className={styles.noPresentation}>{loadError}</div>;
  }

  if (loading || !presentation) {
    return <div className={styles.noPresentation}>Загрузка...</div>;
  }

  if (isPreviewMode) {
    return (
      <PreviewOverlay
        presentation={presentation}
        onClose={() => dispatch(setPreviewMode(false))}
      />
    );
  }

  return (
    <div className={styles.editorPageContainer}>
      <Toolbar
        onExportPdf={() => exportToPdf(presentation)}
        saveStatus={saveStatus}
      />

      {saveStatus === 'conflict' && (
        <div className={styles.conflictBanner}>
          <span>
            Презентация изменена в другом месте или в другой вкладке.
            {conflictError && ` ${conflictError}`}
          </span>
          <div className={styles.conflictActions}>
            <Button text="Загрузить актуальную" size="small" onClick={handleReloadLatest} />
            <Button text="Сохранить как копию" size="small" variant="primary" onClick={handleSaveAsCopy} />
          </div>
        </div>
      )}

      <div className={styles.mainArea}>
        <SlideList />
        <Workspace />
      </div>

      {exportTarget && (
        <div className={styles.pdfExportContainer}>
          {exportTarget.slides.map((slide) => (
            <div
              key={slide.id}
              ref={(el) => {
                if (el) slideRefs.current.set(slide.id, el);
                else slideRefs.current.delete(slide.id);
              }}
            >
              <SlidePreview slide={slide} scale={1} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { EditorPage };
