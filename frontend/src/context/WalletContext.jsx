import React, { createContext, useContext, useReducer, useEffect } from 'react';

const WalletContext = createContext();

const initialState = {
  wallets: {
    solana: null,
    ethereum: null
  },
  currentNetwork: 'solana',
  mnemonic: null,
  balances: {
    solana: 0,
    ethereum: 0
  },
  transactions: {
    solana: [],
    ethereum: []
  },
  isLoading: false,
  error: null
};

function walletReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_MNEMONIC':
      return { ...state, mnemonic: action.payload };
    
    case 'SET_WALLET':
      return {
        ...state,
        wallets: {
          ...state.wallets,
          [action.payload.network]: action.payload.wallet
        }
      };
    
    case 'SET_CURRENT_NETWORK':
      return { ...state, currentNetwork: action.payload };
    
    case 'SET_BALANCE':
      return {
        ...state,
        balances: {
          ...state.balances,
          [action.payload.network]: action.payload.balance
        }
      };
    
    case 'SET_TRANSACTIONS':
      return {
        ...state,
        transactions: {
          ...state.transactions,
          [action.payload.network]: action.payload.transactions
        }
      };
    
    case 'CLEAR_WALLET':
      return initialState;
    
    default:
      return state;
  }
}

export function WalletProvider({ children }) {
  const [state, dispatch] = useReducer(walletReducer, initialState);

  // Load wallet data from localStorage on mount
  useEffect(() => {
    const savedMnemonic = localStorage.getItem('wallet_mnemonic');
    const savedWallets = localStorage.getItem('wallet_data');
    
    if (savedMnemonic && savedWallets) {
      dispatch({ type: 'SET_MNEMONIC', payload: savedMnemonic });
      const wallets = JSON.parse(savedWallets);
      Object.entries(wallets).forEach(([network, wallet]) => {
        if (wallet) {
          dispatch({ type: 'SET_WALLET', payload: { network, wallet } });
        }
      });
    }
  }, []);

  // Save wallet data to localStorage when it changes
  useEffect(() => {
    if (state.mnemonic) {
      localStorage.setItem('wallet_mnemonic', state.mnemonic);
      localStorage.setItem('wallet_data', JSON.stringify(state.wallets));
    }
  }, [state.mnemonic, state.wallets]);

  const contextValue = {
    state,
    dispatch,
    // Helper functions
    setLoading: (loading) => dispatch({ type: 'SET_LOADING', payload: loading }),
    setError: (error) => dispatch({ type: 'SET_ERROR', payload: error }),
    setMnemonic: (mnemonic) => dispatch({ type: 'SET_MNEMONIC', payload: mnemonic }),
    setWallet: (network, wallet) => dispatch({ type: 'SET_WALLET', payload: { network, wallet } }),
    setCurrentNetwork: (network) => dispatch({ type: 'SET_CURRENT_NETWORK', payload: network }),
    setBalance: (network, balance) => dispatch({ type: 'SET_BALANCE', payload: { network, balance } }),
    setTransactions: (network, transactions) => dispatch({ type: 'SET_TRANSACTIONS', payload: { network, transactions } }),
    clearWallet: () => {
      localStorage.removeItem('wallet_mnemonic');
      localStorage.removeItem('wallet_data');
      dispatch({ type: 'CLEAR_WALLET' });
    }
  };

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
