import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.js';
import { LoginPage } from '@/pages/LoginPage/LoginPage.js';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage.js';
import { EditorPage } from '@/pages/EditorPage/EditorPage.js';
import { ViewPage } from '@/pages/ViewPage/ViewPage.js';
import { PresentationsPage } from '@/pages/PresentationsPage/PresentationsPage.js';
import { Toast } from './Toast/Toast.js';
import styles from './App.module.css';
import { useAppDispatch } from '@/store/hooks.js';
import { getToast } from '@/store/selectors.js';
import { useSelector } from 'react-redux';
import { removeToast } from '@/store/slices/uiSlice.js';
import { useCallback } from 'react';

function App() {

  const dispatch = useAppDispatch();
  const toast = useSelector(getToast);
  const closeToast = useCallback(() => dispatch(removeToast()), [dispatch]);

  return (
    <div className={styles.app}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <PresentationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/editor/:id?"
            element={
              <ProtectedRoute>
                <EditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/view/:id"
            element={
              <ProtectedRoute>
                <ViewPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      {toast && (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </div>
  );
}

export { App };
