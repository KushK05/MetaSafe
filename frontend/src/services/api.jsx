import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const walletAPI = {
  // Generate new mnemonic
  generateMnemonic: async () => {
    const response = await api.post('/wallet/generate-mnemonic');
    return response.data;
  },

  // Create wallet from mnemonic
  createWallet: async (mnemonic, network, accountIndex = 0) => {
    const response = await api.post('/wallet/create', {
      mnemonic,
      network,
      accountIndex
    });
    return response.data;
  },

  // Import existing wallet
  importWallet: async (mnemonic, network, accountIndex = 0) => {
    const response = await api.post('/wallet/import', {
      mnemonic,
      network,
      accountIndex
    });
    return response.data;
  },

  // Get wallet balance
  getBalance: async (network, address) => {
    const response = await api.get(`/wallet/balance/${network}/${address}`);
    return response.data;
  },

  // Get private key for transactions (for demo purposes)
  getPrivateKey: async (mnemonic, network, accountIndex = 0) => {
    const response = await api.post('/wallet/get-private-key', {
      mnemonic,
      network,
      accountIndex
    });
    return response.data;
  }
};

export const transactionAPI = {
  // Send transaction
  sendTransaction: async (network, fromPrivateKey, toAddress, amount) => {
    const response = await api.post('/transactions/send', {
      network,
      fromPrivateKey,
      toAddress,
      amount
    });
    return response.data;
  },

  // Get transaction history
  getTransactionHistory: async (network, address) => {
    const response = await api.get(`/transactions/history/${network}/${address}`);
    return response.data;
  },

  // Estimate transaction fee
  estimateFee: async (network, toAddress, amount) => {
    const response = await api.post('/transactions/estimate-fee', {
      network,
      toAddress,
      amount
    });
    return response.data;
  }
};

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response) {
      // Server responded with error status
      throw new Error(error.response.data.error || 'Server error occurred');
    } else if (error.request) {
      // Network error
      throw new Error('Network error - please check your connection');
    } else {
      // Other error
      throw new Error('An unexpected error occurred');
    }
  }
);

export default api;
