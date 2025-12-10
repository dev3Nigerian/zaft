# Setup Guide - Blind NFT Auction dApp

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Git** for version control
- **MetaMask** or compatible Web3 wallet
- **Testnet ETH** (Sepolia or Optimism Sepolia)

## Step-by-Step Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd blind-nft-auction-fhevm

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Environment Configuration

#### Backend (.env)

Create a `.env` file in the root directory:

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Network RPC URLs
SEPOLIA_RPC_URL=https://rpc.sepolia.org
OPSEPOLIA_RPC_URL=https://sepolia.optimism.io

# Private key for deployment (NEVER commit this!)
# Get testnet ETH from: https://faucet.quicknode.com/ethereum/sepolia
PRIVATE_KEY=your_private_key_here_without_0x_prefix

# Optional: FHEVM RPC URL (if using local FHEVM node)
FHEVM_RPC_URL=http://localhost:8545
```

**⚠️ Security Warning**: Never commit your `.env` file or share your private key!

#### Frontend (.env.local)

Create a `.env.local` file in the `frontend` directory:

```bash
cd frontend
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# WalletConnect Project ID
# Get from: https://cloud.walletconnect.com
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here

# Contract addresses (update after deployment)
NEXT_PUBLIC_AUCTION_ADDRESS=0x0000000000000000000000000000000000000000
NEXT_PUBLIC_NFT_ADDRESS=0x0000000000000000000000000000000000000000
```

### 3. Get WalletConnect Project ID

1. Visit [WalletConnect Cloud](https://cloud.walletconnect.com)
2. Sign up or log in
3. Create a new project
4. Copy your Project ID
5. Paste it into `frontend/.env.local`

### 4. Get Testnet ETH

You'll need testnet ETH for deployment and testing:

- **Sepolia**: [QuickNode Faucet](https://faucet.quicknode.com/ethereum/sepolia)
- **Optimism Sepolia**: [Optimism Faucet](https://app.optimism.io/faucet)

### 5. Compile Contracts

```bash
npm run compile
```

This will compile all Solidity contracts and generate artifacts.

### 6. Run Tests

```bash
npm test
```

All tests should pass. If any fail, check your setup.

### 7. Deploy Contracts

#### Deploy to Sepolia

```bash
npm run deploy:sepolia
```

#### Deploy to Optimism Sepolia

```bash
npm run deploy:opsepolia
```

After deployment, you'll see output like:

```
MockNFT deployed to: 0x...
BlindNFTAuction deployed to: 0x...
```

**Important**: Copy these addresses and update:
- `frontend/.env.local` - `NEXT_PUBLIC_AUCTION_ADDRESS` and `NEXT_PUBLIC_NFT_ADDRESS`
- `frontend/config/contracts.ts` - Update default addresses

### 8. Start Frontend

```bash
cd frontend
npm run dev
```

Visit `http://localhost:3000` in your browser.

### 9. Test the dApp

1. **Connect Wallet**: Click "Connect Wallet" and approve the connection
2. **Create NFT**: If using MockNFT, mint an NFT first (you'll need to interact with the contract directly)
3. **Approve NFT**: Approve the auction contract to transfer your NFT
4. **Create Auction**: Fill in the form and create an auction
5. **Place Bids**: Use different accounts to place encrypted bids
6. **Reveal Bids**: After auction ends, reveal bids
7. **End Auction**: End the auction and see the winner

## Troubleshooting

### Common Issues

#### "Cannot find module" errors
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Contract deployment fails
- Check you have testnet ETH
- Verify your RPC URL is correct
- Ensure your private key is correct (no 0x prefix)

#### Frontend won't connect to wallet
- Check WalletConnect Project ID is set
- Ensure you're on a supported network (Sepolia/opSepolia)
- Try clearing browser cache

#### "Insufficient funds" errors
- Get more testnet ETH from faucets
- Check you're on the correct network

#### TypeScript errors in frontend
```bash
cd frontend
rm -rf .next node_modules
npm install
npm run dev
```

### Getting Help

- Check the [README.md](./README.md) for detailed documentation
- Review contract code in `contracts/`
- Check test files in `test/` for usage examples
- Open an issue on GitHub

## Next Steps

- Read the [README.md](./README.md) for detailed documentation
- Check [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) for demo preparation
- Explore the codebase to understand the implementation
- Customize the UI and add features

## Development Tips

### Running Local Hardhat Node

```bash
npx hardhat node
```

This starts a local blockchain. Update your `.env`:
```
SEPOLIA_RPC_URL=http://localhost:8545
```

### Viewing Contract Events

Use Hardhat console or Etherscan:
```bash
npx hardhat console --network sepolia
```

### Gas Optimization

The contracts are optimized, but you can:
- Use `--optimizer-runs` in `hardhat.config.js`
- Batch operations where possible
- Consider using libraries for common code

## Production Deployment Checklist

Before deploying to mainnet:

- [ ] Security audit completed
- [ ] All tests passing
- [ ] Gas optimization reviewed
- [ ] Frontend tested thoroughly
- [ ] Error handling improved
- [ ] Documentation updated
- [ ] Monitoring set up
- [ ] Emergency procedures documented

---

**Happy Building! 🚀**

