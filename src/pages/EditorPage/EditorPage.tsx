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
import { useAppDispatch } from '@/store/hooks.js';
import { getPresentation, getPreview } from '@/store/selectors.js';
import { getPresentation as fetchPresentation } from '@/services/presentation.js';
import styles from './EditorPage.module.css';
import { useNavigate, useParams } from 'react-router-dom';
import { setPresentation } from '@/store/slices/presentationSlice.js';
import { createPresentation } from '@/functions/presentation.js'

function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const presentation = useSelector(getPresentation);
  const isPreviewMode = useSelector(getPreview);
  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();
  const { exportToPdf, exportTarget, slideRefs } = usePdfExport();
  const { status: saveStatus, flush } = useAutoSave(presentation);

  async function handleLeave(): Promise<void> {
    await flush();
    navigate('/');
  }

  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) {
      dispatch(setPresentation(createPresentation('Новая презентация')))
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError('');

    fetchPresentation(id)
      .then((p) => {
        if (!cancelled) dispatch(setPresentation(p));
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
        onPreview={() => dispatch(setPreviewMode(true))}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
        onExportPdf={() => exportToPdf(presentation)}
        saveStatus={saveStatus}
        onLeave={handleLeave}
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
