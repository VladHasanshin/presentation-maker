import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.js';
import { LoginPage } from '@/pages/LoginPage/LoginPage.js';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage.js';
import { EditorPage } from '@/pages/EditorPage/EditorPage.js';
import { ViewPage } from '@/pages/ViewPage/ViewPage.js';
import { PresentationsPage } from '@/pages/PresentationsPage/PresentationsPage.js';
import styles from './App.module.css';

function App() {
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
    </div>
  );
}

export { App };
