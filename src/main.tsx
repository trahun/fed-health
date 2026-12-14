import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { App } from '@/app/App';
import { createAppStore } from '@/app/store';
import { createMockServices } from '@/mocks/createMockServices';
import '@/styles/global.css';

// Composition root: swap `createMockServices()` for a real REST implementation of AppServices.
const store = createAppStore(createMockServices());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
