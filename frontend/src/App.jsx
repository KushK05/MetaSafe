import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useWallet } from './context/WalletContext.jsx';
import WalletSetup from './components/WalletSetup.jsx';
import Dashboard from './components/Dashboard.jsx';
import './App.css';

function App() {
  const { state } = useWallet();
  const [isWalletSetup, setIsWalletSetup] = useState(false);

  useEffect(() => {
    // Check if wallet is already set up
    setIsWalletSetup(!!state.mnemonic && (!!state.wallets.solana || !!state.wallets.ethereum));
  }, [state.mnemonic, state.wallets]);

  return (
    <div className="App">
      <header className="header">
        <div className="container">
          <h1>Web3 Wallet</h1>
          <p>Secure multi-chain wallet for Solana and Ethereum</p>
        </div>
      </header>

      <div className="container">
        <Routes>
          <Route 
            path="/" 
            element={
              isWalletSetup ? 
                <Navigate to="/dashboard" replace /> : 
                <Navigate to="/setup" replace />
            } 
          />
          <Route 
            path="/setup" 
            element={
              isWalletSetup ? 
                <Navigate to="/dashboard" replace /> : 
                <WalletSetup />
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              isWalletSetup ? 
                <Dashboard /> : 
                <Navigate to="/setup" replace />
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
