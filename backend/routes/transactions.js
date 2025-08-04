const express = require('express');
const router = express.Router();
const walletService = require('../services/walletService');
const { ethers } = require('ethers');

// Send transaction
router.post('/send', async (req, res) => {
  try {
    const { network, fromPrivateKey, toAddress, amount } = req.body;
    
    if (!network || !fromPrivateKey || !toAddress || !amount) {
      return res.status(400).json({ 
        error: 'Network, private key, recipient address, and amount are required' 
      });
    }

    let transactionHash;
    if (network === 'solana') {
      transactionHash = await walletService.sendSolanaTransaction(
        fromPrivateKey, 
        toAddress, 
        parseFloat(amount)
      );
    } else if (network === 'ethereum') {
      transactionHash = await walletService.sendEthereumTransaction(
        fromPrivateKey, 
        toAddress, 
        parseFloat(amount)
      );
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      transactionHash,
      status: 'success',
      amount: parseFloat(amount),
      to: toAddress
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get transaction history
router.get('/history/:network/:address', async (req, res) => {
  try {
    const { network, address } = req.params;
    
    let transactions;
    if (network === 'solana') {
      transactions = await walletService.getSolanaTransactionHistory(address);
    } else if (network === 'ethereum') {
      transactions = await walletService.getEthereumTransactionHistory(address);
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      address,
      transactions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Estimate transaction fee
router.post('/estimate-fee', async (req, res) => {
  try {
    const { network, toAddress, amount } = req.body;
    
    if (!network || !toAddress || !amount) {
      return res.status(400).json({ 
        error: 'Network, recipient address, and amount are required' 
      });
    }

    let estimatedFee;
    if (network === 'solana') {
      // Solana has fixed fees for basic transfers
      estimatedFee = 0.000005; // 5,000 lamports
    } else if (network === 'ethereum') {
      // Estimate Ethereum gas fee
      const gasPrice = await walletService.ethProvider.getFeeData();
      const estimatedGas = 21000; // Standard transfer gas limit
      estimatedFee = parseFloat(
        ethers.formatEther(gasPrice.gasPrice * BigInt(estimatedGas))
      );
    } else {
      return res.status(400).json({ error: 'Unsupported network' });
    }

    res.json({ 
      network,
      estimatedFee,
      currency: network === 'solana' ? 'SOL' : 'ETH'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
