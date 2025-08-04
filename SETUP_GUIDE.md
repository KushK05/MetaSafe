# Web3 Wallet Local Setup Guide

## Prerequisites

Before running the application, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (for cloning/managing the repository)

## Step-by-Step Setup Instructions

### 1. Navigate to Project Directory
```bash
cd /Users/kushagrakumar/Projects/Web3Wallet
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Configuration (Optional)

Create environment files if you want to customize settings:

**Backend (.env in backend folder):**
```bash
cd ../backend
# Create .env file (optional - defaults will work)
echo "PORT=5001" > .env
echo "NODE_ENV=development" >> .env
```

**Frontend (.env in frontend folder):**
```bash
cd ../frontend
# Create .env file (optional - defaults will work)
echo "VITE_API_URL=http://localhost:5001/api" > .env
```

## Running the Application

### Option 1: Using the Automated Script (Recommended)

From the project root directory:
```bash
cd /Users/kushagrakumar/Projects/Web3Wallet
chmod +x start-servers.sh
./start-servers.sh
```

### Option 2: Manual Start (Two Terminals)

**Terminal 1 - Backend Server:**
```bash
cd /Users/kushagrakumar/Projects/Web3Wallet/backend
npm start
```
*Backend will run on http://localhost:5001*

**Terminal 2 - Frontend Server:**
```bash
cd /Users/kushagrakumar/Projects/Web3Wallet/frontend
npm run dev
```
*Frontend will run on http://localhost:5173*

## Access the Application

Once both servers are running:

1. **Frontend**: Open your browser and go to http://localhost:5173
2. **Backend API**: Available at http://localhost:5001/api

## Testing the Setup

### 1. Verify Backend is Running
```bash
curl http://localhost:5001/api/wallet/generate-mnemonic -X POST
```
*Should return a JSON response with a mnemonic phrase*

### 2. Verify Frontend is Running
- Navigate to http://localhost:5173 in your browser
- You should see the wallet setup page

## Application Features

### Supported Networks
- **Solana**: Devnet (for testing)
- **Ethereum**: Sepolia testnet (for testing)

### Main Features
1. **Create New Wallet**: Generate a new wallet with 12-word mnemonic
2. **Import Existing Wallet**: Import wallet using existing mnemonic
3. **View Balances**: Check SOL and ETH balances
4. **Send Transactions**: Send crypto to other addresses
5. **Transaction History**: View past transactions
6. **Multi-Network**: Switch between Solana and Ethereum

## Troubleshooting

### Common Issues and Solutions

**1. Port Already in Use**
```bash
# Kill any existing processes on ports 5001 and 5173
lsof -ti:5001 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

**2. Dependencies Issues**
```bash
# Clear npm cache and reinstall
cd backend && rm -rf node_modules package-lock.json && npm install
cd ../frontend && rm -rf node_modules package-lock.json && npm install
```

**3. Backend Connection Issues**
- Make sure backend is running on port 5001
- Check if firewall is blocking the connection
- Verify CORS settings in backend

**4. Frontend Build Issues**
```bash
cd frontend
# Try clearing Vite cache
rm -rf dist .vite
npm run dev
```

## Development Tips

### Backend Development
- Use `npm run dev` in backend folder for auto-restart with nodemon
- API endpoints are available at `/api/wallet/*` and `/api/transactions/*`
- Logs will show in the terminal

### Frontend Development
- Vite provides hot reload automatically
- React DevTools browser extension recommended
- Check browser console for any errors

### Testing Transactions
- Use testnet faucets to get test tokens:
  - **Solana Devnet**: https://faucet.solana.com/
  - **Ethereum Sepolia**: https://sepoliafaucet.com/

## Project Structure

```
Web3Wallet/
├── backend/                 # Node.js Express API
│   ├── server.js           # Main server file
│   ├── routes/             # API routes
│   ├── services/           # Blockchain services
│   └── package.json        # Backend dependencies
├── frontend/               # React Vite frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   └── services/       # API services
│   └── package.json        # Frontend dependencies
└── start-servers.sh        # Automated startup script
```

## Security Notes

⚠️ **Important Security Information:**
- This is a development/testing application
- Uses testnet networks only
- Private keys are stored locally in browser storage
- Never use real mainnet cryptocurrencies with this setup
- Always backup your mnemonic phrases safely

## Need Help?

1. Check the browser console for error messages
2. Check terminal outputs for backend errors
3. Ensure all dependencies are installed correctly
4. Verify network connectivity
5. Check if ports 5001 and 5173 are available

## Quick Commands Summary

```bash
# Complete setup
cd /Users/kushagrakumar/Projects/Web3Wallet
cd backend && npm install
cd ../frontend && npm install

# Start application
cd /Users/kushagrakumar/Projects/Web3Wallet
./start-servers.sh

# Or manually:
# Terminal 1: cd backend && npm start
# Terminal 2: cd frontend && npm run dev
```

Enjoy using your Web3 wallet! 🚀
