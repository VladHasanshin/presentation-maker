/// <reference types="vite/client" />
import './styles/fonts.css';
import { createRoot } from 'react-dom/client';
import { App } from './components/App.js';
import { createTestPresentation } from './data.js';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import { loadPresentation } from './store/slices/historySlice.js';

const initialData = createTestPresentation();
store.dispatch(loadPresentation(initialData, null));
const root = createRoot(document.getElementById('root')!);

root.render(
<Provider store={store}>
  <App />
</Provider>
);