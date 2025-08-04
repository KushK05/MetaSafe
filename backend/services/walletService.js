const { Keypair, Connection, PublicKey, LAMPORTS_PER_SOL, Transaction, SystemProgram } = require('@solana/web3.js');
const { ethers } = require('ethers');
const nacl = require('tweetnacl');
const { generateMnemonic, mnemonicToSeedSync } = require('bip39');
const { derivePath } = require('ed25519-hd-key');
const bs58 = require('bs58');

class WalletService {
  constructor() {
    // Solana connection (devnet for testing)
    this.solanaConnection = new Connection('https://api.devnet.solana.com');
    
    // Ethereum provider (testnet)
    this.ethProvider = new ethers.JsonRpcProvider('https://sepolia.infura.io/v3/your-project-id');
  }

  // Generate new mnemonic
  generateMnemonic() {
    return generateMnemonic();
  }

  // Create Solana wallet from mnemonic
  createSolanaWallet(mnemonic, accountIndex = 0) {
    try {
      const seed = mnemonicToSeedSync(mnemonic);
      const derivedSeed = derivePath(`m/44'/501'/${accountIndex}'/0'`, seed.toString('hex')).key;
      const keypair = Keypair.fromSeed(derivedSeed);
      
      return {
        publicKey: keypair.publicKey.toString(),
        privateKey: bs58.encode(keypair.secretKey),
        address: keypair.publicKey.toString()
      };
    } catch (error) {
      throw new Error(`Failed to create Solana wallet: ${error.message}`);
    }
  }

  // Create Ethereum wallet from mnemonic
  createEthereumWallet(mnemonic, accountIndex = 0) {
    try {
      // Create wallet directly from mnemonic and derivation path
      const path = `m/44'/60'/0'/0/${accountIndex}`;
      const hdNode = ethers.HDNodeWallet.fromMnemonic(
        ethers.Mnemonic.fromPhrase(mnemonic), 
        path
      );
      
      return {
        publicKey: hdNode.publicKey,
        privateKey: hdNode.privateKey,
        address: hdNode.address
      };
    } catch (error) {
      throw new Error(`Failed to create Ethereum wallet: ${error.message}`);
    }
  }

  // Get Solana balance
  async getSolanaBalance(publicKey) {
    try {
      const balance = await this.solanaConnection.getBalance(new PublicKey(publicKey));
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      throw new Error(`Failed to get Solana balance: ${error.message}`);
    }
  }

  // Get Ethereum balance
  async getEthereumBalance(address) {
    try {
      const balance = await this.ethProvider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      throw new Error(`Failed to get Ethereum balance: ${error.message}`);
    }
  }

  // Send Solana transaction
  async sendSolanaTransaction(fromPrivateKey, toAddress, amount) {
    try {
      const fromKeypair = Keypair.fromSecretKey(bs58.decode(fromPrivateKey));
      const toPublicKey = new PublicKey(toAddress);
      
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: fromKeypair.publicKey,
          toPubkey: toPublicKey,
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      const signature = await this.solanaConnection.sendTransaction(transaction, [fromKeypair]);
      await this.solanaConnection.confirmTransaction(signature);
      
      return signature;
    } catch (error) {
      throw new Error(`Failed to send Solana transaction: ${error.message}`);
    }
  }

  // Send Ethereum transaction
  async sendEthereumTransaction(privateKey, toAddress, amount) {
    try {
      const wallet = new ethers.Wallet(privateKey, this.ethProvider);
      
      const transaction = {
        to: toAddress,
        value: ethers.parseEther(amount.toString()),
        gasLimit: 21000,
      };

      const txResponse = await wallet.sendTransaction(transaction);
      await txResponse.wait();
      
      return txResponse.hash;
    } catch (error) {
      throw new Error(`Failed to send Ethereum transaction: ${error.message}`);
    }
  }

  // Get transaction history for Solana
  async getSolanaTransactionHistory(publicKey) {
    try {
      const signatures = await this.solanaConnection.getSignaturesForAddress(
        new PublicKey(publicKey),
        { limit: 10 }
      );
      
      const transactions = await Promise.all(
        signatures.map(async (sig) => {
          const tx = await this.solanaConnection.getTransaction(sig.signature);
          return {
            signature: sig.signature,
            blockTime: sig.blockTime,
            status: sig.err ? 'failed' : 'success',
            amount: tx?.meta?.postBalances[0] - tx?.meta?.preBalances[0] || 0
          };
        })
      );
      
      return transactions;
    } catch (error) {
      throw new Error(`Failed to get Solana transaction history: ${error.message}`);
    }
  }

  // Get transaction history for Ethereum
  async getEthereumTransactionHistory(address) {
    try {
      // This is a simplified version - in production, you'd use a service like Etherscan API
      const latestBlock = await this.ethProvider.getBlockNumber();
      const transactions = [];
      
      // Check recent blocks for transactions involving this address
      for (let i = 0; i < 10 && i < latestBlock; i++) {
        const block = await this.ethProvider.getBlock(latestBlock - i, true);
        if (block && block.transactions) {
          const relevantTxs = block.transactions.filter(tx => 
            tx.to === address || tx.from === address
          );
          transactions.push(...relevantTxs.map(tx => ({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: ethers.formatEther(tx.value),
            blockNumber: tx.blockNumber,
            timestamp: block.timestamp
          })));
        }
      }
      
      return transactions.slice(0, 10);
    } catch (error) {
      throw new Error(`Failed to get Ethereum transaction history: ${error.message}`);
    }
  }
}

module.exports = new WalletService();
