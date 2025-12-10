# Project Structure

This document explains the organization of the Blind NFT Auction dApp project.

## Directory Structure

```
blind-nft-auction-fhevm/
├── contracts/              # Solidity smart contracts
│   ├── BlindNFTAuction.sol    # Main auction contract
│   └── MockNFT.sol             # ERC-721 NFT for testing
│
├── test/                   # Hardhat tests
│   └── BlindNFTAuction.test.js
│
├── scripts/                # Deployment and utility scripts
│   └── deploy.js              # Contract deployment script
│
├── frontend/              # Next.js 14 frontend application
│   ├── app/                  # Next.js App Router
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── providers.tsx      # Web3 providers setup
│   │   └── globals.css         # Global styles
│   │
│   ├── components/            # React components
│   │   ├── Header.tsx         # App header
│   │   ├── CreateAuction.tsx  # Auction creation form
│   │   ├── AuctionList.tsx    # List of auctions
│   │   ├── AuctionCard.tsx    # Individual auction card
│   │   ├── PlaceBidModal.tsx  # Bid placement modal
│   │   └── RevealBidModal.tsx # Bid reveal modal
│   │
│   ├── config/                # Configuration files
│   │   └── contracts.ts        # Contract addresses and ABIs
│   │
│   ├── package.json           # Frontend dependencies
│   ├── next.config.js         # Next.js configuration
│   ├── tailwind.config.js     # Tailwind CSS configuration
│   └── tsconfig.json          # TypeScript configuration
│
├── hardhat.config.js      # Hardhat configuration
├── package.json           # Root dependencies
├── .gitignore            # Git ignore rules
├── README.md             # Main documentation
├── SETUP.md              # Setup instructions
├── DEMO_SCRIPT.md        # Demo video scripts
├── CONTRIBUTING.md       # Contribution guidelines
└── PROJECT_STRUCTURE.md  # This file
```

## Key Files Explained

### Smart Contracts

#### `contracts/BlindNFTAuction.sol`
Main auction contract implementing:
- Encrypted bid storage
- FHE-based bid comparisons (conceptual)
- Vickrey auction mechanism
- NFT transfer and payment handling

**Key Functions:**
- `createAuction()` - Create new auction
- `placeBid()` - Place encrypted bid
- `revealBid()` - Reveal bid after auction ends
- `endAuction()` - Finalize auction and determine winner

#### `contracts/MockNFT.sol`
Simple ERC-721 NFT contract for testing:
- Minting functionality
- Standard ERC-721 interface
- Ownable access control

### Tests

#### `test/BlindNFTAuction.test.js`
Comprehensive test suite covering:
- Auction creation
- Bid placement
- Bid revealing
- Winner determination
- Refund logic
- Edge cases

### Frontend

#### `frontend/app/`
Next.js 14 App Router structure:
- Uses React Server Components where possible
- Client components marked with `'use client'`
- Providers setup for Web3 connectivity

#### `frontend/components/`
Reusable React components:
- **Header**: App navigation and wallet connection
- **CreateAuction**: Form for creating new auctions
- **AuctionList**: Displays all auctions
- **AuctionCard**: Individual auction display with actions
- **PlaceBidModal**: Modal for placing encrypted bids
- **RevealBidModal**: Modal for revealing bids

#### `frontend/config/contracts.ts`
Centralized contract configuration:
- Contract addresses (from environment variables)
- Contract ABIs
- Network configuration

### Configuration Files

#### `hardhat.config.js`
Hardhat project configuration:
- Solidity compiler settings
- Network configurations (Sepolia, opSepolia)
- Path configurations

#### `package.json` (root)
Root project dependencies:
- Hardhat and plugins
- OpenZeppelin contracts
- Testing libraries

#### `frontend/package.json`
Frontend dependencies:
- Next.js 14
- React 18
- Wagmi/Viem for Web3
- WalletConnect
- Tailwind CSS

## Data Flow

### Auction Creation Flow
1. User connects wallet (frontend)
2. User fills auction form (CreateAuction component)
3. Frontend calls `createAuction()` (smart contract)
4. Contract transfers NFT and creates auction
5. Event emitted, frontend updates

### Bidding Flow
1. User views auction (AuctionCard)
2. User clicks "Place Bid" (PlaceBidModal)
3. Frontend encrypts bid amount (simplified in demo)
4. Frontend calls `placeBid()` with encrypted data
5. Contract stores encrypted bid
6. Event emitted, UI updates

### Reveal Flow
1. Auction ends (time-based)
2. User clicks "Reveal Bid" (RevealBidModal)
3. User enters bid amount
4. Frontend calls `revealBid()`
5. Contract verifies and updates rankings
6. Event emitted, UI updates

### End Auction Flow
1. All bids revealed
2. User clicks "End Auction"
3. Frontend calls `endAuction()`
4. Contract determines winner (Vickrey)
5. NFT transferred to winner
6. Payments processed (seller, refunds)
7. Events emitted, UI updates

## Technology Stack

### Smart Contracts
- **Solidity** 0.8.23
- **Hardhat** - Development framework
- **OpenZeppelin** - Security libraries
- **Chai/Mocha** - Testing

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Wagmi** - React hooks for Ethereum
- **Viem** - Ethereum library
- **WalletConnect** - Wallet connections

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Git** - Version control

## Environment Variables

### Root `.env`
- `SEPOLIA_RPC_URL` - Sepolia RPC endpoint
- `OPSEPOLIA_RPC_URL` - Optimism Sepolia RPC endpoint
- `PRIVATE_KEY` - Deployer private key

### Frontend `.env.local`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` - WalletConnect project ID
- `NEXT_PUBLIC_AUCTION_ADDRESS` - Deployed auction contract address
- `NEXT_PUBLIC_NFT_ADDRESS` - Deployed NFT contract address

## Build Artifacts

### Hardhat
- `artifacts/` - Compiled contract artifacts
- `cache/` - Hardhat cache
- `typechain-types/` - TypeScript types for contracts

### Next.js
- `frontend/.next/` - Next.js build output
- `frontend/node_modules/` - Dependencies

## Testing Structure

Tests are organized by contract:
- Each contract has a corresponding test file
- Tests cover happy paths and edge cases
- Integration tests verify end-to-end flows

## Deployment Structure

### Scripts
- `scripts/deploy.js` - Main deployment script
  - Deploys MockNFT
  - Deploys BlindNFTAuction
  - Verifies contracts (on testnets)

### Networks
- **Hardhat Network** - Local development
- **Sepolia** - Ethereum testnet
- **Optimism Sepolia** - Optimism testnet

## Future Structure Additions

Potential additions:
- `subgraph/` - The Graph subgraph for indexing
- `docs/` - Additional documentation
- `scripts/verify.js` - Contract verification script
- `scripts/mint-nft.js` - NFT minting utility
- `frontend/hooks/` - Custom React hooks
- `frontend/utils/` - Utility functions
- `frontend/types/` - TypeScript type definitions

---

This structure is designed for scalability and maintainability. As the project grows, new directories and files can be added following these patterns.

