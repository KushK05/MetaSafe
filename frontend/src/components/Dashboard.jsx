import React, { useEffect, useState } from 'react';
import { useWallet } from '../context/WalletContext.jsx';
import { walletAPI, transactionAPI } from '../services/api.jsx';
import WalletBalance from './WalletBalance.jsx';
import SendTransaction from './SendTransaction.jsx';
import TransactionHistory from './TransactionHistory.jsx';
import WalletInfo from './WalletInfo.jsx';
import toast from 'react-hot-toast';
import { Wallet, Send, History, Info, LogOut } from 'lucide-react';

function Dashboard() {
  const [activeTab, setActiveTab] = useState('balance');
  const { state, setBalance, setTransactions, clearWallet, setCurrentNetwork } = useWallet();

  useEffect(() => {
    loadWalletData();
  }, [state.currentNetwork]);

  const loadWalletData = async () => {
    const currentWallet = state.wallets[state.currentNetwork];
    if (!currentWallet) return;

    try {
      // Load balance
      const balanceResponse = await walletAPI.getBalance(state.currentNetwork, currentWallet.address);
      setBalance(state.currentNetwork, balanceResponse.balance);

      // Load transaction history
      const historyResponse = await transactionAPI.getTransactionHistory(
        state.currentNetwork, 
        currentWallet.address
      );
      setTransactions(state.currentNetwork, historyResponse.transactions);
    } catch (error) {
      console.error('Failed to load wallet data:', error);
      toast.error('Failed to load wallet data');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out? Make sure you have saved your recovery phrase.')) {
      clearWallet();
      toast.success('Logged out successfully');
    }
  };

  const tabs = [
    { id: 'balance', label: 'Balance', icon: Wallet },
    { id: 'send', label: 'Send', icon: Send },
    { id: 'history', label: 'History', icon: History },
    { id: 'info', label: 'Wallet Info', icon: Info },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'balance':
        return <WalletBalance onRefresh={loadWalletData} />;
      case 'send':
        return <SendTransaction onTransactionComplete={loadWalletData} />;
      case 'history':
        return <TransactionHistory />;
      case 'info':
        return <WalletInfo />;
      default:
        return <WalletBalance onRefresh={loadWalletData} />;
    }
  };

  // Show message if no wallets are available
  if (!state.wallets.solana && !state.wallets.ethereum) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>No Wallets Found</h2>
        <p>Please set up your wallet first.</p>
        <button className="btn btn-primary" onClick={() => window.location.href = '/setup'}>
          Set Up Wallet
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Network Selector */}
      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Select Network</h3>
        <div className="network-selector">
          {Object.entries(state.wallets).map(([network, wallet]) => (
            wallet && (
              <button
                key={network}
                className={`network-btn ${state.currentNetwork === network ? 'active' : ''}`}
                onClick={() => setCurrentNetwork(network)}
              >
                {network.charAt(0).toUpperCase() + network.slice(1)}
              </button>
            )
          ))}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="card">
        <div className="tabs">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <IconComponent size={18} />
                {tab.label}
              </button>
            );
          })}
          <button
            className="tab"
            onClick={handleLogout}
            style={{ marginLeft: 'auto', color: '#dc3545' }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Tab Content */}
        <div style={{ marginTop: '20px' }}>
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
