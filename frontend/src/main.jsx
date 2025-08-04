import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx'
import { WalletProvider } from './context/WalletContext.jsx';
import { Toaster } from 'react-hot-toast';
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <WalletProvider>
        <App />
        <Toaster position="top-right" />
      </WalletProvider>
    </BrowserRouter>
  </StrictMode>,
)
