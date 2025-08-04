import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../context/WalletContext.jsx';
import { walletAPI } from '../services/api.jsx';
import toast from 'react-hot-toast';
import { Plus, Download, Eye, EyeOff } from 'lucide-react';

function WalletSetup() {
  const [setupMode, setSetupMode] = useState(null); // 'create' or 'import'
  const [mnemonic, setMnemonic] = useState('');
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [confirmationMnemonic, setConfirmationMnemonic] = useState('');
  const [step, setStep] = useState(1);
  const [selectedNetworks, setSelectedNetworks] = useState(['solana', 'ethereum']);
  
  const { setMnemonic: setGlobalMnemonic, setWallet, setLoading, state } = useWallet();
  const navigate = useNavigate();

  const handleCreateWallet = async () => {
    try {
      setLoading(true);
      const response = await walletAPI.generateMnemonic();
      setMnemonic(response.mnemonic);
      setStep(2);
      toast.success('Mnemonic generated successfully!');
    } catch (error) {
      toast.error('Failed to generate mnemonic: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImportWallet = () => {
    setSetupMode('import');
    setStep(2);
  };

  const validateMnemonic = (mnemonicPhrase) => {
    const words = mnemonicPhrase.trim().split(' ');
    return words.length === 12 || words.length === 24;
  };

  const handleMnemonicConfirmation = () => {
    if (setupMode === 'create') {
      if (confirmationMnemonic.trim() === mnemonic.trim()) {
        setStep(3);
      } else {
        toast.error('Mnemonic phrases do not match. Please try again.');
      }
    } else {
      if (validateMnemonic(mnemonic)) {
        setStep(3);
      } else {
        toast.error('Invalid mnemonic phrase. Please enter 12 or 24 words.');
      }
    }
  };

  const handleCreateWallets = async () => {
    try {
      setLoading(true);
      setGlobalMnemonic(mnemonic);
      
      // Create wallets for selected networks
      for (const network of selectedNetworks) {
        try {
          const response = await walletAPI.createWallet(mnemonic, network);
          setWallet(network, response.wallet);
          toast.success(`${network.charAt(0).toUpperCase() + network.slice(1)} wallet created!`);
        } catch (error) {
          toast.error(`Failed to create ${network} wallet: ${error.message}`);
        }
      }
      
      toast.success('Wallet setup completed!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to set up wallet: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="card fade-in">
      <h2 style={{ marginBottom: '24px', textAlign: 'center' }}>Set Up Your Wallet</h2>
      <p style={{ marginBottom: '32px', textAlign: 'center', color: '#6c757d' }}>
        Choose how you'd like to set up your Web3 wallet
      </p>
      
      <div style={{ display: 'flex', gap: '20px', flexDirection: 'column' }}>
        <button
          className="btn btn-primary"
          onClick={() => {
            setSetupMode('create');
            handleCreateWallet();
          }}
          disabled={state.isLoading}
          style={{ padding: '20px', fontSize: '18px' }}
        >
          <Plus size={24} />
          Create New Wallet
        </button>
        
        <button
          className="btn btn-secondary"
          onClick={handleImportWallet}
          style={{ padding: '20px', fontSize: '18px' }}
        >
          <Download size={24} />
          Import Existing Wallet
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="card fade-in">
      {setupMode === 'create' ? (
        <>
          <h2 style={{ marginBottom: '24px' }}>Your Recovery Phrase</h2>
          <div style={{ background: '#fff3cd', padding: '16px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #ffeaa7' }}>
            <strong>⚠️ Important:</strong> Write down this recovery phrase and store it safely. 
            You'll need it to restore your wallet. Never share it with anyone!
          </div>
          
          <div className="wallet-address" style={{ position: 'relative' }}>
            {showMnemonic ? mnemonic : '••• ••• ••• ••• ••• ••• ••• ••• ••• ••• ••• •••'}
            <button
              onClick={() => setShowMnemonic(!showMnemonic)}
              style={{ 
                position: 'absolute', 
                right: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {showMnemonic ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          
          <div className="form-group">
            <label className="form-label">Confirm your recovery phrase:</label>
            <textarea
              className="input"
              rows="3"
              placeholder="Enter your recovery phrase to confirm"
              value={confirmationMnemonic}
              onChange={(e) => setConfirmationMnemonic(e.target.value)}
            />
          </div>
        </>
      ) : (
        <>
          <h2 style={{ marginBottom: '24px' }}>Import Your Wallet</h2>
          <div className="form-group">
            <label className="form-label">Enter your recovery phrase:</label>
            <textarea
              className="input"
              rows="3"
              placeholder="Enter your 12 or 24 word recovery phrase"
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
            />
          </div>
        </>
      )}
      
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button
          className="btn btn-secondary"
          onClick={() => {
            setStep(1);
            setSetupMode(null);
            setMnemonic('');
            setConfirmationMnemonic('');
          }}
        >
          Back
        </button>
        <button
          className="btn btn-primary"
          onClick={handleMnemonicConfirmation}
          disabled={setupMode === 'create' ? !confirmationMnemonic : !mnemonic}
        >
          Continue
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="card fade-in">
      <h2 style={{ marginBottom: '24px' }}>Select Networks</h2>
      <p style={{ marginBottom: '24px', color: '#6c757d' }}>
        Choose which blockchain networks you'd like to support:
      </p>
      
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={selectedNetworks.includes('solana')}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedNetworks([...selectedNetworks, 'solana']);
              } else {
                setSelectedNetworks(selectedNetworks.filter(n => n !== 'solana'));
              }
            }}
            style={{ marginRight: '12px' }}
          />
          <span style={{ fontSize: '16px' }}>Solana (SOL)</span>
        </label>
        
        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={selectedNetworks.includes('ethereum')}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedNetworks([...selectedNetworks, 'ethereum']);
              } else {
                setSelectedNetworks(selectedNetworks.filter(n => n !== 'ethereum'));
              }
            }}
            style={{ marginRight: '12px' }}
          />
          <span style={{ fontSize: '16px' }}>Ethereum (ETH)</span>
        </label>
      </div>
      
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button
          className="btn btn-secondary"
          onClick={() => setStep(2)}
        >
          Back
        </button>
        <button
          className="btn btn-primary"
          onClick={handleCreateWallets}
          disabled={selectedNetworks.length === 0 || state.isLoading}
        >
          {state.isLoading ? 'Creating...' : 'Create Wallet'}
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
    </div>
  );
}

export default WalletSetup;
