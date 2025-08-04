import React from 'react';
import { useWallet } from '../context/WalletContext.jsx';
import { RefreshCw, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

function WalletBalance({ onRefresh }) {
  const { state, setLoading } = useWallet();
  const currentWallet = state.wallets[state.currentNetwork];
  const currentBalance = state.balances[state.currentNetwork];

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await onRefresh();
      toast.success('Balance updated');
    } catch (error) {
      toast.error('Failed to refresh balance');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  if (!currentWallet) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
        <p>No wallet found for {state.currentNetwork}</p>
      </div>
    );
  }

  const getCurrencySymbol = (network) => {
    switch (network) {
      case 'solana':
        return 'SOL';
      case 'ethereum':
        return 'ETH';
      default:
        return '';
    }
  };

  return (
    <div>
      {/* Balance Display */}
      <div className="balance-card">
        <div className="balance-amount">
          {currentBalance !== undefined ? currentBalance.toFixed(6) : '0.000000'}
        </div>
        <div className="balance-currency">
          {getCurrencySymbol(state.currentNetwork)}
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleRefresh}
          disabled={state.isLoading}
          style={{ marginTop: '16px' }}
        >
          <RefreshCw size={16} className={state.isLoading ? 'rotating' : ''} />
          {state.isLoading ? 'Updating...' : 'Refresh'}
        </button>
      </div>

      {/* Wallet Address */}
      <div style={{ marginTop: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>Wallet Address</h4>
        <div className="wallet-address" style={{ position: 'relative' }}>
          {currentWallet.address}
          <button
            onClick={() => copyToClipboard(currentWallet.address, 'Address')}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <Copy size={16} />
          </button>
        </div>
      </div>

      {/* Public Key */}
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ marginBottom: '12px' }}>Public Key</h4>
        <div className="wallet-address" style={{ position: 'relative' }}>
          {currentWallet.publicKey}
          <button
            onClick={() => copyToClipboard(currentWallet.publicKey, 'Public key')}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            <Copy size={16} />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button
          className="btn btn-primary"
          onClick={() => copyToClipboard(currentWallet.address, 'Receive address')}
        >
          <Copy size={16} />
          Copy Address to Receive
        </button>
      </div>

      {/* Network Info */}
      <div style={{ marginTop: '24px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '8px' }}>Network Information</h4>
        <p style={{ margin: '4px 0', color: '#6c757d' }}>
          <strong>Network:</strong> {state.currentNetwork.charAt(0).toUpperCase() + state.currentNetwork.slice(1)}
        </p>
        <p style={{ margin: '4px 0', color: '#6c757d' }}>
          <strong>Environment:</strong> {state.currentNetwork === 'solana' ? 'Devnet' : 'Sepolia Testnet'}
        </p>
      </div>
    </div>
  );
}

// Add CSS for rotating animation
const style = document.createElement('style');
style.textContent = `
  .rotating {
    animation: rotate 1s linear infinite;
  }
  
  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;
document.head.appendChild(style);

export default WalletBalance;
