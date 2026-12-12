import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.js';
import { LoginPage } from '@/pages/LoginPage/LoginPage.js';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage.js';
import { EditorPage } from '@/pages/EditorPage/EditorPage.js';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/editor"
          element={
            <ProtectedRoute>
              <EditorPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export { App };
