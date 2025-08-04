import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext.jsx';
import { transactionAPI } from '../services/api.jsx';
import toast from 'react-hot-toast';
import { History, RefreshCw, ExternalLink, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

function TransactionHistory() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { state, setTransactions } = useWallet();
  
  const currentWallet = state.wallets[state.currentNetwork];
  const currentTransactions = state.transactions[state.currentNetwork] || [];

  const refreshTransactions = async () => {
    if (!currentWallet) return;

    try {
      setIsRefreshing(true);
      const response = await transactionAPI.getTransactionHistory(
        state.currentNetwork,
        currentWallet.address
      );
      setTransactions(state.currentNetwork, response.transactions);
      toast.success('Transaction history updated');
    } catch (error) {
      toast.error('Failed to refresh transaction history');
      console.error(error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatAmount = (amount, network) => {
    const symbol = network === 'solana' ? 'SOL' : 'ETH';
    if (typeof amount === 'string' && !isNaN(parseFloat(amount))) {
      return `${parseFloat(amount).toFixed(6)} ${symbol}`;
    }
    if (typeof amount === 'number') {
      return `${amount.toFixed(6)} ${symbol}`;
    }
    return `0.000000 ${symbol}`;
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    
    const date = new Date(timestamp * 1000); // Convert to milliseconds
    if (isNaN(date.getTime())) {
      return 'Unknown';
    }
    
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getTransactionType = (transaction, walletAddress) => {
    if (state.currentNetwork === 'solana') {
      // For Solana, we check the amount to determine direction
      return transaction.amount > 0 ? 'received' : 'sent';
    } else {
      // For Ethereum, we compare addresses
      if (transaction.from?.toLowerCase() === walletAddress?.toLowerCase()) {
        return 'sent';
      } else if (transaction.to?.toLowerCase() === walletAddress?.toLowerCase()) {
        return 'received';
      }
      return 'unknown';
    }
  };

  const getExplorerUrl = (transaction) => {
    if (state.currentNetwork === 'solana') {
      return `https://explorer.solana.com/tx/${transaction.signature}?cluster=devnet`;
    } else {
      return `https://sepolia.etherscan.io/tx/${transaction.hash}`;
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
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '24px' 
      }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={24} />
          Transaction History
        </h3>
        <button
          className="btn btn-secondary"
          onClick={refreshTransactions}
          disabled={isRefreshing}
        >
          <RefreshCw size={16} className={isRefreshing ? 'rotating' : ''} />
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {currentTransactions.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px', 
          background: '#f8f9fa',
          borderRadius: '8px',
          color: '#6c757d'
        }}>
          <History size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
          <h4 style={{ marginBottom: '8px' }}>No Transactions Yet</h4>
          <p style={{ margin: 0 }}>
            Your transaction history will appear here once you start sending or receiving crypto.
          </p>
        </div>
      ) : (
        <div className="transaction-list">
          {currentTransactions.map((transaction, index) => {
            const transactionType = getTransactionType(transaction, currentWallet.address);
            const isReceived = transactionType === 'received';
            const isSent = transactionType === 'sent';
            
            return (
              <div key={index} className="transaction-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                  {/* Transaction Icon */}
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isReceived ? '#d4edda' : isSent ? '#f8d7da' : '#e2e3e5',
                    color: isReceived ? '#155724' : isSent ? '#721c24' : '#6c757d'
                  }}>
                    {isReceived ? (
                      <ArrowDownLeft size={20} />
                    ) : isSent ? (
                      <ArrowUpRight size={20} />
                    ) : (
                      <History size={20} />
                    )}
                  </div>

                  {/* Transaction Details */}
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start',
                      marginBottom: '4px'
                    }}>
                      <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>
                        {transactionType} {state.currentNetwork === 'solana' ? 'SOL' : 'ETH'}
                      </span>
                      <span style={{ 
                        fontWeight: 'bold',
                        color: isReceived ? '#28a745' : isSent ? '#dc3545' : '#6c757d'
                      }}>
                        {isReceived ? '+' : isSent ? '-' : ''}
                        {formatAmount(
                          state.currentNetwork === 'solana' 
                            ? Math.abs(transaction.amount) / 1000000000 // Convert lamports to SOL
                            : transaction.value || 0,
                          state.currentNetwork
                        )}
                      </span>
                    </div>

                    <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '4px' }}>
                      {formatDate(transaction.blockTime || transaction.timestamp)}
                    </div>

                    <div className="transaction-hash" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>
                        {state.currentNetwork === 'solana' 
                          ? `${transaction.signature?.substring(0, 20)}...`
                          : `${transaction.hash?.substring(0, 20)}...`
                        }
                      </span>
                      <button
                        onClick={() => window.open(getExplorerUrl(transaction), '_blank')}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '2px',
                          color: '#6c757d'
                        }}
                        title="View on explorer"
                      >
                        <ExternalLink size={14} />
                      </button>
                    </div>

                    {/* Status */}
                    <div style={{ marginTop: '4px' }}>
                      <span style={{
                        fontSize: '12px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: transaction.status === 'success' || !transaction.err ? '#d4edda' : '#f8d7da',
                        color: transaction.status === 'success' || !transaction.err ? '#155724' : '#721c24'
                      }}>
                        {transaction.status === 'success' || !transaction.err ? 'Success' : 'Failed'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Network Info */}
      <div style={{ 
        marginTop: '24px', 
        padding: '16px', 
        background: '#f8f9fa', 
        borderRadius: '8px',
        fontSize: '14px',
        color: '#6c757d'
      }}>
        <p style={{ margin: '0 0 8px 0' }}>
          <strong>Network:</strong> {state.currentNetwork.charAt(0).toUpperCase() + state.currentNetwork.slice(1)}
        </p>
        <p style={{ margin: 0 }}>
          <strong>Environment:</strong> {state.currentNetwork === 'solana' ? 'Devnet' : 'Sepolia Testnet'}
        </p>
      </div>
    </div>
  );
}

export default TransactionHistory;
