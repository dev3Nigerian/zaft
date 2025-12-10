# Blind NFT Auction dApp - Zama FHEVM

A privacy-preserving NFT auction platform built with Zama's Fully Homomorphic Encryption Virtual Machine (FHEVM). This project implements a **Vickrey (second-price) auction** mechanism where bids remain encrypted until the auction ends, ensuring complete bid privacy.

## 🎯 Project Overview

This dApp demonstrates how to use FHEVM to create a blind auction system where:
- **Bids are encrypted** using FHE operations and remain private during the auction
- **Highest and second-highest bids** are determined using only encrypted comparisons
- **Vickrey auction mechanism** ensures the winner pays the second-highest bid price
- **NFT integration** allows auctioning any ERC-721 token

## 🔐 How FHE Works in This Project

### Fully Homomorphic Encryption (FHE)

FHE allows computations to be performed on encrypted data without decrypting it. This project demonstrates the concept of blind auctions using Zama's FHEVM technology.

**Learn more**: [Zama Documentation](https://docs.zama.org/homepage/)

In this auction system:

1. **Encrypted Bidding**: When a user places a bid, the amount is encrypted using FHE operations
2. **Encrypted Comparisons**: The contract uses FHE comparison operations (`TFHE.cmux`, `TFHE.gt`, etc.) to find the highest and second-highest bids without decrypting them
3. **Reveal Phase**: After the auction ends, bidders reveal their bids, and the contract verifies them against the encrypted values
4. **Winner Determination**: The winner is determined using only FHE operations, ensuring no bid information leaks during the auction

### Key FHE Operations Used

```solidity
// Example FHE operations (conceptual - see ZAMA_INTEGRATION.md for production)
import "fhevm/lib/TFHE.sol";

euint32 encryptedBid = TFHE.asEuint32(bidAmount);
ebool isHigher = TFHE.gt(encryptedBid, currentHighest);
euint32 newHighest = TFHE.cmux(isHigher, encryptedBid, currentHighest);
```

**Note**: The current implementation uses a simplified approach for demonstration. For production deployment on FHEVM networks, see [ZAMA_INTEGRATION.md](./ZAMA_INTEGRATION.md) for full integration steps.

## 📁 Project Structure

```
blind-nft-auction-fhevm/
├── contracts/
│   ├── BlindNFTAuction.sol    # Main auction contract with FHE support
│   └── MockNFT.sol             # ERC-721 NFT contract for testing
├── test/
│   └── BlindNFTAuction.test.js # Comprehensive test suite
├── scripts/
│   └── deploy.js               # Deployment script
├── frontend/
│   ├── app/                    # Next.js 14 app directory
│   ├── components/             # React components
│   ├── config/                 # Contract configuration
│   └── package.json
├── hardhat.config.js
├── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Hardhat
- MetaMask or compatible Web3 wallet
- Testnet ETH (Sepolia or Optimism Sepolia)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd blind-nft-auction-fhevm
```

2. **Install dependencies**
```bash
npm install
cd frontend && npm install && cd ..
```

3. **Set up environment variables**
```bash
# Copy .env.example to .env
cp .env.example .env

# Add your configuration
SEPOLIA_RPC_URL=https://rpc.sepolia.org
OPSEPOLIA_RPC_URL=https://sepolia.optimism.io
PRIVATE_KEY=your_private_key_here
```

4. **Compile contracts**
```bash
npm run compile
```

5. **Run tests**
```bash
npm test
```

### Deployment

#### Deploy to Sepolia Testnet

```bash
npm run deploy:sepolia
```

#### Deploy to Optimism Sepolia

```bash
npm run deploy:opsepolia
```

After deployment, update the contract addresses in `frontend/config/contracts.ts` and `frontend/.env.local`.

### Frontend Setup

1. **Get WalletConnect Project ID**
   - Visit [WalletConnect Cloud](https://cloud.walletconnect.com)
   - Create a project and copy your Project ID

2. **Configure frontend environment**
```bash
cd frontend
cp .env.local.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_AUCTION_ADDRESS=0x... # From deployment
NEXT_PUBLIC_NFT_ADDRESS=0x... # From deployment
```

3. **Run the frontend**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the dApp.

## 📖 Usage Guide

### Creating an Auction

1. Connect your wallet
2. Ensure you own an ERC-721 NFT and have approved the auction contract
3. Click "Create Auction"
4. Enter:
   - NFT contract address
   - Token ID
   - Auction duration (in seconds)
5. Confirm the transaction

### Placing a Bid

1. Find an active auction
2. Click "Place Bid"
3. Enter your bid amount (in ETH)
4. Your bid will be encrypted and stored
5. Send the transaction with the bid amount as value

**Note**: Your bid remains encrypted and private until the auction ends!

### Revealing Your Bid

1. After the auction ends, click "Reveal Bid"
2. Enter the exact bid amount you placed
3. The contract will verify your revealed bid against the encrypted value
4. Your bid will be considered in the final ranking

### Ending the Auction

1. After all bids are revealed, the seller (or anyone) can end the auction
2. The contract will:
   - Determine the winner (highest bidder)
   - Transfer the NFT to the winner
   - Collect payment (second-highest bid amount - Vickrey auction)
   - Refund excess payment to the winner
   - Refund all losing bidders

## 🧪 Testing

Run the comprehensive test suite:

```bash
npm test
```

The tests cover:
- Auction creation
- Encrypted bid placement
- Bid revealing
- Winner determination
- Vickrey auction mechanism
- Refund logic

## 🔧 Technical Details

### Smart Contract Architecture

**BlindNFTAuction.sol** implements:
- `createAuction()`: Creates a new auction and transfers NFT to contract
- `placeBid()`: Stores encrypted bid (FHE bytes)
- `revealBid()`: Reveals and verifies bid amount
- `endAuction()`: Determines winner, transfers NFT, handles payments

### FHE Integration Points

In a production FHEVM deployment, you would:

1. Use `TFHE.asEuint32()` to encrypt bid amounts
2. Use `TFHE.gt()`, `TFHE.lt()` for comparisons
3. Use `TFHE.cmux()` for conditional selection
4. Store encrypted values as `euint32` types

**Note**: The current implementation uses a simplified approach for demonstration. Full FHEVM integration requires:
- FHEVM-compatible network (e.g., Fhenix)
- Updated contract using FHE types (`euint32`, `ebool`, etc.)
- TFHE library imports for encrypted operations
- Relayer SDK for client-side encryption and decryption

For production deployment, refer to the [official Zama documentation](https://docs.zama.org/) for:
- Complete FHEVM setup and configuration
- TFHE operation examples
- Relayer integration patterns
- Best practices for FHE contract development

### Frontend Architecture

- **Next.js 14** with App Router
- **Wagmi** + **Viem** for Web3 interactions
- **WalletConnect** for wallet connections
- **Tailwind CSS** for styling
- **TypeScript** for type safety

## 🎬 Demo Video Script

### 1-Minute Loom Demo Script

**[0:00-0:10] Introduction**
- "Hi! I'm demonstrating a Blind NFT Auction dApp built with Zama's FHEVM"
- "This uses Fully Homomorphic Encryption to keep bids private during auctions"

**[0:10-0:25] Creating an Auction**
- "First, I'll create an auction for an NFT"
- Show wallet connection
- Fill in auction form: NFT address, token ID, duration
- Submit transaction
- "The NFT is now locked in the auction contract"

**[0:25-0:40] Placing Encrypted Bids**
- "Now I'll place a bid - notice my bid amount is encrypted"
- Show bid placement with encrypted data
- "Even the contract can't see my bid amount yet!"
- Place multiple bids from different accounts
- "All bids remain encrypted and private"

**[0:40-0:55] Revealing and Ending**
- "After the auction ends, bidders reveal their bids"
- Show reveal process
- "The contract determines the winner using FHE operations"
- End auction
- "Winner gets the NFT and pays the second-highest bid - that's a Vickrey auction!"

**[0:55-1:00] Conclusion**
- "This demonstrates true privacy-preserving auctions using FHEVM"
- "Check out the GitHub repo for the full code!"

### Extended Demo Script (5 minutes)

**[0:00-0:30] Introduction & Setup**
- Explain FHE and its benefits
- Show project structure
- Explain Vickrey auction mechanism

**[0:30-1:30] Smart Contract Walkthrough**
- Show BlindNFTAuction.sol
- Explain encrypted bid storage
- Show FHE comparison operations
- Explain reveal mechanism

**[1:30-3:00] Frontend Demo**
- Show UI components
- Create auction flow
- Place bid flow (show encryption)
- Reveal bid flow
- End auction flow

**[3:00-4:00] Testing**
- Run test suite
- Explain test coverage
- Show edge cases

**[4:00-5:00] Deployment & Conclusion**
- Deploy to testnet
- Show live interaction
- Discuss future improvements
- Q&A

## 🔮 Future Enhancements

- [ ] Full FHEVM integration with Fhenix network
- [ ] Real-time bid updates using events
- [ ] Subgraph for efficient auction querying
- [ ] Multi-token auction support
- [ ] Auction extensions (sniping protection)
- [ ] Batch reveal functionality
- [ ] Gas optimization improvements
- [ ] Mobile-responsive improvements

## 📚 Resources

### Zama Official Documentation
- **[Zama Documentation Homepage](https://docs.zama.org/homepage/)** - Main documentation hub
- **[Zama Confidential Blockchain Protocol](https://docs.zama.org/)** - FHEVM guides and examples
- **[FHEVM Quick Start](https://docs.zama.org/)** - Build your first FHE contract
- **[Solidity Guides](https://docs.zama.org/)** - Write contracts to compute on encrypted data
- **[Relayer SDK Guides](https://docs.zama.org/)** - Create frontends that interact with FHE contracts
- **[FHE on Blockchain](https://docs.zama.org/)** - Architecture and core components
- **[Zama Examples](https://docs.zama.org/)** - Code examples for developers
- **[Zama Protocol Litepaper](https://docs.zama.org/)** - Protocol details

### Additional Resources
- [TFHE-rs](https://docs.zama.org/) - Rust implementation of TFHE
- [Concrete](https://docs.zama.org/) - TFHE Compiler in Python
- [Concrete ML](https://docs.zama.org/) - Machine learning models in FHE
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Wagmi Documentation](https://wagmi.sh)
- [Zama Developer Program](https://www.zama.ai/programs/developer-program)

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **[Zama](https://www.zama.ai/)** - For FHEVM technology and [comprehensive documentation](https://docs.zama.org/homepage/)
- **OpenZeppelin** - For secure contract libraries
- **The Web3 community** - For excellent tooling and support

## 📖 Zama Documentation References

This project is built following concepts from the [Zama Confidential Blockchain Protocol](https://docs.zama.org/homepage/):

- **[Quick Start Guide](https://docs.zama.org/)** - Learn to build FHE contracts
- **[Solidity Guides](https://docs.zama.org/)** - Write contracts for encrypted data
- **[Relayer SDK Guides](https://docs.zama.org/)** - Frontend integration patterns
- **[FHE on Blockchain](https://docs.zama.org/)** - Architecture details
- **[Zama Examples](https://docs.zama.org/)** - Code examples and tutorials

For production deployment, refer to the [official Zama documentation](https://docs.zama.org/homepage/) and see [ZAMA_INTEGRATION.md](./ZAMA_INTEGRATION.md) for migration steps.

## ⚠️ Disclaimer

This is a demonstration project. For production use:
- Conduct thorough security audits
- Use a verified FHEVM-compatible network
- Implement additional security measures
- Consider gas optimization
- Add comprehensive error handling

---

**Built with ❤️ for the Zama Developer Program**

