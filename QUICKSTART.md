# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites Check

- [ ] Node.js 18+ installed
- [ ] npm/yarn installed
- [ ] MetaMask installed
- [ ] Testnet ETH (Sepolia or opSepolia)

## Installation (2 minutes)

```bash
# 1. Install dependencies
npm install
cd frontend && npm install && cd ..

# 2. Set up environment
cp .env.example .env
# Edit .env with your private key

cd frontend
cp .env.local.example .env.local
# Edit .env.local with WalletConnect Project ID
cd ..
```

## Get WalletConnect Project ID (1 minute)

1. Go to https://cloud.walletconnect.com
2. Sign up/login
3. Create project
4. Copy Project ID to `frontend/.env.local`

## Deploy Contracts (1 minute)

```bash
# Compile
npm run compile

# Deploy to Sepolia
npm run deploy:sepolia

# Copy contract addresses to frontend/.env.local
```

## Start Frontend (1 minute)

```bash
cd frontend
npm run dev
```

Visit http://localhost:3000

## First Steps

1. **Connect Wallet** - Click "Connect Wallet" button
2. **Mint NFT** (if using MockNFT):
   - Use Hardhat console or Etherscan
   - Call `mint(yourAddress)` on MockNFT contract
3. **Approve NFT**:
   - Approve auction contract to transfer your NFT
4. **Create Auction**:
   - Fill in the form
   - Submit transaction
5. **Place Bids**:
   - Use different accounts
   - Place encrypted bids
6. **Reveal & End**:
   - After auction ends, reveal bids
   - End auction to finalize

## Troubleshooting

**"Cannot find module"**
```bash
rm -rf node_modules package-lock.json
npm install
```

**"Insufficient funds"**
- Get testnet ETH from faucets
- Sepolia: https://faucet.quicknode.com/ethereum/sepolia

**Frontend won't connect**
- Check WalletConnect Project ID
- Ensure network is Sepolia/opSepolia
- Clear browser cache

## Next Steps

- Read [README.md](./README.md) for detailed docs
- Check [SETUP.md](./SETUP.md) for comprehensive setup
- Review [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) for demo prep

---

**Ready to build! 🚀**

