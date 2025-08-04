import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext.jsx';
import toast from 'react-hot-toast';
import { Info, Copy, Eye, EyeOff, AlertTriangle, Download, Trash2 } from 'lucide-react';

function WalletInfo() {
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { state, clearWallet } = useWallet();
  
  const currentWallet = state.wallets[state.currentNetwork];

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const exportWalletData = () => {
    const walletData = {
      network: state.currentNetwork,
      address: currentWallet.address,
      publicKey: currentWallet.publicKey,
      mnemonic: state.mnemonic,
      exportedAt: new Date().toISOString()
    };

    const dataStr = JSON.stringify(walletData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.currentNetwork}-wallet-backup.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('Wallet data exported successfully');
  };

  const handleDeleteWallet = () => {
    if (confirmDelete) {
      clearWallet();
      toast.success('Wallet deleted successfully');
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 5000); // Reset after 5 seconds
    }
  };

  if (!currentWallet) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
        <p>No wallet found for {state.currentNetwork}</p>
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Info size={24} />
        Wallet Information
      </h3>

      {/* Current Network */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>Current Network</h4>
        <div style={{
          padding: '16px',
          background: '#e3f2fd',
          borderRadius: '8px',
          border: '1px solid #bbdefb'
        }}>
          <p style={{ margin: '0 0 8px 0', fontWeight: '600' }}>
            {state.currentNetwork.charAt(0).toUpperCase() + state.currentNetwork.slice(1)}
          </p>
          <p style={{ margin: 0, fontSize: '14px', color: '#6c757d' }}>
            Environment: {state.currentNetwork === 'solana' ? 'Devnet' : 'Sepolia Testnet'}
          </p>
        </div>
      </div>

      {/* Wallet Address */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>Wallet Address</h4>
        <div className="wallet-address" style={{ position: 'relative' }}>
          {currentWallet.address}
          <button
            onClick={() => copyToClipboard(currentWallet.address, 'Wallet address')}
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
      <div style={{ marginBottom: '24px' }}>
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

      {/* Recovery Phrase */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Recovery Phrase
          <AlertTriangle size={16} style={{ color: '#f39c12' }} />
        </h4>
        
        <div style={{
          background: '#fff3cd',
          padding: '12px',
          borderRadius: '8px',
          marginBottom: '12px',
          border: '1px solid #ffeaa7',
          fontSize: '14px'
        }}>
          <strong>⚠️ Security Warning:</strong> Never share your recovery phrase with anyone. 
          Anyone with access to this phrase can control your wallet and steal your funds.
        </div>

        <div className="wallet-address" style={{ position: 'relative' }}>
          {showMnemonic ? state.mnemonic : '••• ••• ••• ••• ••• ••• ••• ••• ••• ••• ••• •••'}
          <div style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            gap: '8px'
          }}>
            <button
              onClick={() => setShowMnemonic(!showMnemonic)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px'
              }}
              title={showMnemonic ? 'Hide recovery phrase' : 'Show recovery phrase'}
            >
              {showMnemonic ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            {showMnemonic && (
              <button
                onClick={() => copyToClipboard(state.mnemonic, 'Recovery phrase')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px'
                }}
                title="Copy recovery phrase"
              >
                <Copy size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Available Networks */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>Available Networks</h4>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {Object.entries(state.wallets).map(([network, wallet]) => (
            wallet && (
              <div
                key={network}
                style={{
                  padding: '8px 16px',
                  background: state.currentNetwork === network ? '#667eea' : '#f8f9fa',
                  color: state.currentNetwork === network ? 'white' : '#495057',
                  borderRadius: '8px',
                  border: '1px solid #dee2e6',
                  fontSize: '14px'
                }}
              >
                {network.charAt(0).toUpperCase() + network.slice(1)}
                {state.currentNetwork === network && ' (Current)'}
              </div>
            )
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ marginBottom: '12px' }}>Actions</h4>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={exportWalletData}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Download size={16} />
            Export Wallet
          </button>
          
          <button
            className={`btn ${confirmDelete ? 'btn-danger' : 'btn-secondary'}`}
            onClick={handleDeleteWallet}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Trash2 size={16} />
            {confirmDelete ? 'Confirm Delete' : 'Delete Wallet'}
          </button>
        </div>
        
        {confirmDelete && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: '8px',
            fontSize: '14px',
            color: '#721c24'
          }}>
            <strong>⚠️ Warning:</strong> This will permanently delete your wallet from this device. 
            Make sure you have backed up your recovery phrase! Click "Confirm Delete" again to proceed.
          </div>
        )}
      </div>

      {/* Technical Details */}
      <div style={{
        padding: '16px',
        background: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #dee2e6'
      }}>
        <h4 style={{ marginBottom: '12px' }}>Technical Details</h4>
        <div style={{ fontSize: '14px', color: '#6c757d' }}>
          <p style={{ margin: '4px 0' }}>
            <strong>Derivation Path:</strong> {
              state.currentNetwork === 'solana' 
                ? "m/44'/501'/0'/0'"
                : "m/44'/60'/0'/0/0"
            }
          </p>
          <p style={{ margin: '4px 0' }}>
            <strong>Wallet Type:</strong> HD (Hierarchical Deterministic)
          </p>
          <p style={{ margin: '4px 0' }}>
            <strong>Created:</strong> {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default WalletInfo;
