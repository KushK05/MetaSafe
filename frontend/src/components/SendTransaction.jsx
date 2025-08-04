import React, { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext.jsx';
import { transactionAPI, walletAPI } from '../services/api.jsx';
import toast from 'react-hot-toast';
import { Send, DollarSign } from 'lucide-react';

function SendTransaction({ onTransactionComplete }) {
  const [recipientAddress, setRecipientAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [estimatedFee, setEstimatedFee] = useState(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  const { state } = useWallet();
  const currentWallet = state.wallets[state.currentNetwork];
  const currentBalance = state.balances[state.currentNetwork];

  // Get private key by calling the backend API (more secure)
  const getPrivateKey = async () => {
    try {
      // In a secure implementation, we'd call the backend to sign the transaction
      // For this demo, we'll use a placeholder that indicates we need the backend
      return 'PRIVATE_KEY_FROM_BACKEND';
    } catch (error) {
      throw new Error('Unable to access private key');
    }
  };

  useEffect(() => {
    if (recipientAddress && amount && parseFloat(amount) > 0) {
      estimateFee();
    } else {
      setEstimatedFee(null);
    }
  }, [recipientAddress, amount, state.currentNetwork]);

  const estimateFee = async () => {
    try {
      setIsEstimating(true);
      const response = await transactionAPI.estimateFee(
        state.currentNetwork,
        recipientAddress,
        parseFloat(amount)
      );
      setEstimatedFee(response.estimatedFee);
    } catch (error) {
      console.error('Failed to estimate fee:', error);
      setEstimatedFee(null);
    } finally {
      setIsEstimating(false);
    }
  };

  const validateForm = () => {
    if (!recipientAddress.trim()) {
      toast.error('Please enter a recipient address');
      return false;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return false;
    }

    if (parseFloat(amount) > currentBalance) {
      toast.error('Insufficient balance');
      return false;
    }

    if (estimatedFee && (parseFloat(amount) + estimatedFee) > currentBalance) {
      toast.error('Insufficient balance to cover transaction and fees');
      return false;
    }

    return true;
  };

  const handleSendTransaction = async () => {
    if (!validateForm()) return;

    try {
      setIsSending(true);
      
      // For this demo, we need to get the private key from the backend
      // In a real app, the backend would handle signing
      const privateKeyResponse = await walletAPI.getPrivateKey(
        state.mnemonic,
        state.currentNetwork
      );
      
      if (!privateKeyResponse?.privateKey) {
        throw new Error('Unable to access private key');
      }

      const response = await transactionAPI.sendTransaction(
        state.currentNetwork,
        privateKeyResponse.privateKey,
        recipientAddress.trim(),
        parseFloat(amount)
      );

      toast.success(
        `Transaction sent successfully! Hash: ${response.transactionHash.substring(0, 10)}...`
      );

      // Clear form
      setRecipientAddress('');
      setAmount('');
      setEstimatedFee(null);

      // Refresh wallet data
      if (onTransactionComplete) {
        await onTransactionComplete();
      }

    } catch (error) {
      toast.error('Transaction failed: ' + error.message);
    } finally {
      setIsSending(false);
    }
  };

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
        <Send size={24} />
        Send {getCurrencySymbol(state.currentNetwork)}
      </h3>

      {/* Current Balance */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '16px', 
        borderRadius: '8px', 
        marginBottom: '24px',
        textAlign: 'center'
      }}>
        <p style={{ margin: 0, color: '#6c757d' }}>Available Balance</p>
        <p style={{ margin: '4px 0 0 0', fontSize: '1.2rem', fontWeight: 'bold' }}>
          {currentBalance !== undefined ? currentBalance.toFixed(6) : '0.000000'} {getCurrencySymbol(state.currentNetwork)}
        </p>
      </div>

      {/* Send Form */}
      <div className="form-group">
        <label className="form-label">Recipient Address</label>
        <input
          type="text"
          className="input"
          placeholder={
            state.currentNetwork === 'solana' 
              ? 'Enter Solana address (Base58)' 
              : 'Enter Ethereum address (0x...)'
          }
          value={recipientAddress}
          onChange={(e) => setRecipientAddress(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          Amount ({getCurrencySymbol(state.currentNetwork)})
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type="number"
            className="input"
            placeholder="0.000000"
            step="0.000001"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ paddingRight: '50px' }}
          />
          <span style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#6c757d',
            fontSize: '14px'
          }}>
            {getCurrencySymbol(state.currentNetwork)}
          </span>
        </div>
      </div>

      {/* Quick Amount Buttons */}
      <div style={{ marginBottom: '20px' }}>
        <p style={{ marginBottom: '8px', fontSize: '14px', color: '#6c757d' }}>Quick amounts:</p>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[0.1, 0.5, 1.0].map((quickAmount) => (
            <button
              key={quickAmount}
              className="btn btn-secondary"
              style={{ fontSize: '12px', padding: '6px 12px' }}
              onClick={() => setAmount(quickAmount.toString())}
              disabled={quickAmount > currentBalance}
            >
              {quickAmount} {getCurrencySymbol(state.currentNetwork)}
            </button>
          ))}
          <button
            className="btn btn-secondary"
            style={{ fontSize: '12px', padding: '6px 12px' }}
            onClick={() => {
              const maxAmount = estimatedFee 
                ? Math.max(0, currentBalance - estimatedFee) 
                : currentBalance;
              setAmount(maxAmount.toFixed(6));
            }}
            disabled={currentBalance <= 0}
          >
            Max
          </button>
        </div>
      </div>

      {/* Transaction Fee Estimate */}
      {(estimatedFee !== null || isEstimating) && (
        <div style={{ 
          background: '#e3f2fd', 
          padding: '16px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: '1px solid #bbdefb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <DollarSign size={16} />
            <span style={{ fontWeight: '600' }}>Transaction Fee</span>
          </div>
          {isEstimating ? (
            <p style={{ margin: 0, color: '#6c757d' }}>Estimating...</p>
          ) : (
            <>
              <p style={{ margin: '0 0 8px 0' }}>
                Estimated Fee: <strong>{estimatedFee} {getCurrencySymbol(state.currentNetwork)}</strong>
              </p>
              <p style={{ margin: 0, fontSize: '14px', color: '#6c757d' }}>
                Total: <strong>{(parseFloat(amount || 0) + estimatedFee).toFixed(6)} {getCurrencySymbol(state.currentNetwork)}</strong>
              </p>
            </>
          )}
        </div>
      )}

      {/* Send Button */}
      <button
        className="btn btn-primary"
        onClick={handleSendTransaction}
        disabled={
          !recipientAddress || 
          !amount || 
          parseFloat(amount) <= 0 || 
          parseFloat(amount) > currentBalance ||
          isEstimating ||
          isSending
        }
        style={{ width: '100%', padding: '16px', fontSize: '16px' }}
      >
        {isSending ? 'Sending...' : `Send ${amount || '0'} ${getCurrencySymbol(state.currentNetwork)}`}
      </button>

      {/* Warning */}
      <div style={{ 
        marginTop: '16px', 
        padding: '12px', 
        background: '#fff3cd', 
        border: '1px solid #ffeaa7',
        borderRadius: '8px',
        fontSize: '14px'
      }}>
        <strong>⚠️ Warning:</strong> Transactions on the blockchain are irreversible. 
        Please double-check the recipient address and amount before sending.
      </div>
    </div>
  );
}

export default SendTransaction;
