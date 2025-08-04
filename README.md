# Web3 Wallet

A modern, secure Web3 wallet application that supports both Solana and Ethereum networks. Built with React frontend and Node.js backend.

## Features

### 🔐 Wallet Management
- **Create New Wallets**: Generate new wallet with secure 12-word mnemonic phrases
- **Import Existing Wallets**: Import wallets using existing mnemonic phrases
- **Multi-Network Support**: Support for both Solana and Ethereum networks
- **HD Wallet**: Hierarchical Deterministic wallet implementation

### 💰 Cryptocurrency Operations
- **View Balances**: Real-time balance display for SOL and ETH
- **Send Transactions**: Send crypto to any valid address
- **Receive Crypto**: Generate receive addresses with QR codes
- **Transaction History**: View complete transaction history
- **Fee Estimation**: Automatic transaction fee calculation

### 🛡️ Security Features
- **Mnemonic Seed Phrases**: Standard BIP39 mnemonic generation
- **Local Storage**: Private keys never leave your device
- **Testnet Support**: Safe testing on Solana Devnet and Ethereum Sepolia
- **Secure Key Derivation**: Standard derivation paths for compatibility

## Technology Stack

### Frontend
- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and development server
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **React Hot Toast**: Beautiful notifications
- **Lucide React**: Modern icon library

### Backend
- **Node.js & Express**: RESTful API server
- **Solana Web3.js**: Solana blockchain integration
- **Ethers.js**: Ethereum blockchain integration
- **TweetNaCl**: Cryptographic operations
- **BIP39**: Mnemonic phrase generation and validation

### Blockchain Integration
- **Solana**: Web3.js for Solana operations
- **Ethereum**: Ethers.js for Ethereum operations
- **HD Wallets**: Standard derivation paths
- **Testnet Networks**: Safe development environment

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Web3Wallet
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Setup Frontend
```bash
cd ../frontend
npm install
npm start
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
Web3Wallet/
├── backend/
│   ├── routes/
│   │   ├── wallet.js          # Wallet management routes
│   │   └── transactions.js    # Transaction routes
│   ├── services/
│   │   └── walletService.js   # Core wallet operations
│   ├── server.js              # Express server setup
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.js       # Main dashboard
    │   │   ├── WalletSetup.js     # Wallet creation/import
    │   │   ├── WalletBalance.js   # Balance display
    │   │   ├── SendTransaction.js # Send crypto interface
    │   │   ├── TransactionHistory.js # Transaction history
    │   │   └── WalletInfo.js      # Wallet information
    │   ├── context/
    │   │   └── WalletContext.js   # Global state management
    │   ├── services/
    │   │   └── api.js             # API service layer
    │   ├── App.js
    │   └── index.js
    ├── public/
    └── package.json
```

## API Endpoints

### Wallet Management
- `POST /api/wallet/generate-mnemonic` - Generate new mnemonic phrase
- `POST /api/wallet/create` - Create wallet from mnemonic
- `POST /api/wallet/import` - Import existing wallet
- `GET /api/wallet/balance/:network/:address` - Get wallet balance

### Transactions
- `POST /api/transactions/send` - Send transaction
- `GET /api/transactions/history/:network/:address` - Get transaction history
- `POST /api/transactions/estimate-fee` - Estimate transaction fee

## Supported Networks

### Solana
- **Network**: Devnet (for testing)
- **Currency**: SOL
- **Features**: Fast transactions, low fees
- **Explorer**: https://explorer.solana.com

### Ethereum
- **Network**: Sepolia Testnet (for testing)
- **Currency**: ETH
- **Features**: Smart contract support
- **Explorer**: https://sepolia.etherscan.io

## Security Considerations

### ⚠️ Important Security Notes
1. **Mnemonic Phrases**: Never share your 12-word recovery phrase with anyone
2. **Private Keys**: Private keys are stored locally and never transmitted
3. **Testnet Only**: This demo uses testnet - never use with real funds
4. **Backup**: Always backup your mnemonic phrase securely

### Production Deployment
For production use, implement additional security measures:
- Hardware wallet integration
- Multi-signature support
- Enhanced encryption
- Secure key management
- Rate limiting and authentication

## Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm start    # Start React development server
```

### Environment Variables
Create `.env` files in both backend and frontend directories:

**Backend (.env):**
```
PORT=5000
SOLANA_RPC_URL=https://api.devnet.solana.com
ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/your-project-id
```

**Frontend (.env):**
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Testing

### Get Test Tokens

#### Solana (Devnet)
```bash
# Airdrop SOL to your wallet
solana airdrop 2 <your-wallet-address> --url devnet
```

#### Ethereum (Sepolia)
- Use Sepolia faucet: https://faucet.sepolia.dev/
- Request testnet ETH using your wallet address

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions and support:
- Create an issue on GitHub
- Check the documentation
- Review the code examples

## Disclaimer

This is a demonstration application built for educational purposes. Do not use with real cryptocurrency or on mainnet without proper security audits and additional security measures.
