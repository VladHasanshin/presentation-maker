import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Toolbar } from '@/components/Toolbar/Toolbar.js';
import { SlideList } from '@/components/Slides/SlideList/SlideList.js';
import { SlidePreview } from '@/components/Slides/SlidePreview/SlidePreview.js';
import { Workspace } from '@/components/Workspace/Workspace.js';
import { PreviewOverlay } from '@/components/Preview/PreviewOverlay.js';
import { useHistoryUI } from '@/hooks/useHistoryUI.js';
import { usePdfExport } from '@/hooks/usePdfExport.js';
import { useServerSync } from '@/hooks/useServerSync.js';
import { setPreviewMode } from '@/store/slices/uiSlice.js';
import { useAppDispatch } from '@/store/hooks.js';
import { getActiveSlideId, getPresentation, getPreview } from '@/store/selectors.js';
import { fetchPresentation } from '@/store/slices/serverSlice.js';
import styles from './EditorPage.module.css';
import { useParams } from 'react-router-dom';
import { loadPresentation } from '@/store/slices/historySlice.js';
import { createPresentation } from '@/functions/presentation.js'
import { useApiError } from '@/hooks/useApiError';

function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const dispatch = useAppDispatch();
  const handleError = useApiError();
  const presentation = useSelector(getPresentation);
  const activeSlideId = useSelector(getActiveSlideId);
  const isPreviewMode = useSelector(getPreview);
  const { onUndo, onRedo } = useHistoryUI();
  const { exportToPdf, exportTarget, slideRefs } = usePdfExport();
  const { status: saveStatus, triggerSave } = useServerSync(presentation);

  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) {
      setLoadError('');
      dispatch(loadPresentation(createPresentation('Новая презентация')));
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');

    dispatch(fetchPresentation(id)).then((action) => {
      if (cancelled) return;
      if (fetchPresentation.fulfilled.match(action)) {
        dispatch(loadPresentation(action.payload));
        return;
      }
      if (fetchPresentation.rejected.match(action)) {
        const message = handleError(action.error, {
          fallback: 'Не удалось загрузить презентацию',
          mode: 'inline'
        });
        if (message) setLoadError(message);
      }
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    }
  }, [id, dispatch, handleError])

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
        initialSlideId={activeSlideId}
        onClose={() => dispatch(setPreviewMode(false))}
      />
    );
  }

  return (
    <div className={styles.editorPageContainer}>
      <Toolbar
        onExportPdf={() => exportToPdf(presentation)}
        saveStatus={saveStatus}
        onRetrySave={triggerSave}
      />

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
