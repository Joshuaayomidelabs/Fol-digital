import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { GrowthProvider } from './context/GrowthContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <AuthProvider>
      <GrowthProvider>
        <App />
      </GrowthProvider>
    </AuthProvider>
  </BrowserRouter>
);
