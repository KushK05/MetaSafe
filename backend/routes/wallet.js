const express = require('express');
const router = express.Router();
const walletService = require('../services/walletService');

// Generate new mnemonic
router.post('/generate-mnemonic', (req, res) => {
  try {
    const mnemonic = walletService.generateMnemonic();
    res.json({ mnemonic });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create wallet from mnemonic
router.post('/create', (req, res) => {
  try {
    const { mnemonic, network, accountIndex = 0 } = req.body;
    
    if (!mnemonic || !network) {
      return res.status(400).json({ error: 'Mnemonic and network are required' });
    }

    let wallet;
    if (network === 'solana') {
      wallet = walletService.createSolanaWallet(mnemonic, accountIndex);
    } else if (network === 'ethereum') {
      wallet = walletService.createEthereumWallet(mnemonic, accountIndex);
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      wallet: {
        address: wallet.address,
        publicKey: wallet.publicKey
        // Note: Never send private key in response for security
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get wallet balance
router.get('/balance/:network/:address', async (req, res) => {
  try {
    const { network, address } = req.params;
    
    let balance;
    if (network === 'solana') {
      balance = await walletService.getSolanaBalance(address);
    } else if (network === 'ethereum') {
      balance = await walletService.getEthereumBalance(address);
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ network, address, balance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Import wallet (validate mnemonic and return wallet info)
router.post('/import', (req, res) => {
  try {
    const { mnemonic, network, accountIndex = 0 } = req.body;
    
    if (!mnemonic || !network) {
      return res.status(400).json({ error: 'Mnemonic and network are required' });
    }

    let wallet;
    if (network === 'solana') {
      wallet = walletService.createSolanaWallet(mnemonic, accountIndex);
    } else if (network === 'ethereum') {
      wallet = walletService.createEthereumWallet(mnemonic, accountIndex);
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      wallet: {
        address: wallet.address,
        publicKey: wallet.publicKey
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get private key for transaction signing (demo purposes - not secure for production)
router.post('/get-private-key', (req, res) => {
  try {
    const { mnemonic, network, accountIndex = 0 } = req.body;
    
    if (!mnemonic || !network) {
      return res.status(400).json({ error: 'Mnemonic and network are required' });
    }

    let wallet;
    if (network === 'solana') {
      wallet = walletService.createSolanaWallet(mnemonic, accountIndex);
    } else if (network === 'ethereum') {
      wallet = walletService.createEthereumWallet(mnemonic, accountIndex);
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      privateKey: wallet.privateKey
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
