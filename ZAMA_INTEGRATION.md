# Zama FHEVM Integration Guide

This document explains how to upgrade this project to use full Zama FHEVM capabilities based on the [official Zama documentation](https://docs.zama.org/homepage/).

## Current Implementation Status

The current implementation demonstrates the **concept** of blind auctions using a simplified approach. To deploy on a real FHEVM network, you'll need to integrate the official Zama libraries and patterns.

## Zama Documentation Structure

According to the [Zama documentation](https://docs.zama.org/homepage/), the Zama Confidential Blockchain Protocol includes:

1. **Quick Start** - Build your first contract step by step
2. **Solidity Guides** - Write contracts to compute on encrypted data
3. **Relayer SDK Guides** - Create frontends that interact with contracts
4. **FHE on Blockchain** - Explore the architecture and core components
5. **Examples** - Review code examples for developers

## Required Changes for Full FHEVM Integration

### 1. Smart Contract Updates

#### Current Approach (Simplified)
```solidity
struct EncryptedBid {
    bytes encryptedAmount; // Stored as bytes
    // ...
}
```

#### FHEVM Approach (Production)
```solidity
import "fhevm/lib/TFHE.sol";

struct EncryptedBid {
    euint32 encryptedAmount; // FHE encrypted type
    // ...
}

function placeBid(uint256 auctionId, euint32 encryptedAmount) external {
    // Store encrypted value directly
    bids[auctionId][msg.sender].encryptedAmount = encryptedAmount;
    
    // Compare encrypted values
    ebool isHigher = TFHE.gt(encryptedAmount, auctions[auctionId].highestBid);
    auctions[auctionId].highestBid = TFHE.cmux(isHigher, encryptedAmount, auctions[auctionId].highestBid);
}
```

### 2. Frontend Integration

#### Using Relayer SDK

According to Zama's [Relayer SDK Guides](https://docs.zama.org/), you'll need to:

1. **Initialize the Relayer SDK**
```typescript
import { FhevmInstance, createInstance } from "fhevmjs";

const instance = await createInstance({
  chainId: 1, // Fhenix network ID
  publicKey: contractPublicKey,
});
```

2. **Encrypt Bid Amount**
```typescript
const encryptedBid = instance.encrypt32(bidAmount);
```

3. **Generate Reencryption Key**
```typescript
const reencryptionKey = instance.generatePublicKey(contractAddress);
```

4. **Call Contract with Encrypted Data**
```typescript
const tx = await contract.placeBid(auctionId, encryptedBid, {
  value: bidAmount, // Still send plain value for refunds
});
```

### 3. Network Configuration

#### Fhenix Network Setup

For production, deploy to Fhenix (Zama's FHEVM testnet):

```javascript
// hardhat.config.js
networks: {
  fhenix: {
    url: "https://api.testnet.fhenix.zone:7747",
    chainId: 42069,
    accounts: [process.env.PRIVATE_KEY],
  },
}
```

### 4. Key FHE Operations

Based on Zama's [Solidity Guides](https://docs.zama.org/), use these TFHE operations:

#### Comparison Operations
```solidity
ebool isGreater = TFHE.gt(encryptedA, encryptedB);
ebool isLess = TFHE.lt(encryptedA, encryptedB);
ebool isEqual = TFHE.eq(encryptedA, encryptedB);
```

#### Conditional Selection
```solidity
euint32 result = TFHE.cmux(condition, valueIfTrue, valueIfFalse);
```

#### Arithmetic Operations
```solidity
euint32 sum = TFHE.add(encryptedA, encryptedB);
euint32 diff = TFHE.sub(encryptedA, encryptedB);
euint32 product = TFHE.mul(encryptedA, encryptedB);
```

#### Decryption (for reveal)
```solidity
uint32 decrypted = TFHE.decrypt(encryptedValue);
```

### 5. Contract Structure Updates

#### Update BlindNFTAuction.sol

```solidity
import "fhevm/lib/TFHE.sol";

contract BlindNFTAuction {
    struct Auction {
        // ... existing fields
        euint32 highestBid;        // Encrypted highest bid
        euint32 secondHighestBid;  // Encrypted second-highest bid
    }
    
    struct EncryptedBid {
        euint32 encryptedAmount;   // FHE encrypted type
        address bidder;
        uint256 timestamp;
        bool revealed;
    }
    
    function placeBid(uint256 auctionId, euint32 encryptedAmount) external payable {
        // Store encrypted bid
        bids[auctionId][msg.sender].encryptedAmount = encryptedAmount;
        
        // Update highest bid using FHE comparison
        ebool isNewHighest = TFHE.gt(encryptedAmount, auctions[auctionId].highestBid);
        ebool isNewSecond = TFHE.gt(encryptedAmount, auctions[auctionId].secondHighestBid);
        ebool isNotHighest = TFHE.lt(encryptedAmount, auctions[auctionId].highestBid);
        
        // Update second highest if new bid is between highest and second highest
        ebool shouldUpdateSecond = TFHE.and(isNewSecond, isNotHighest);
        auctions[auctionId].secondHighestBid = TFHE.cmux(
            shouldUpdateSecond,
            encryptedAmount,
            auctions[auctionId].secondHighestBid
        );
        
        // Update highest if new bid is higher
        auctions[auctionId].highestBid = TFHE.cmux(
            isNewHighest,
            encryptedAmount,
            auctions[auctionId].highestBid
        );
        
        // Update bidders
        if (isNewHighest) {
            auctions[auctionId].secondHighestBidder = auctions[auctionId].highestBidder;
            auctions[auctionId].highestBidder = msg.sender;
        }
    }
    
    function revealBid(uint256 auctionId) external {
        // Decrypt and verify bid
        uint32 revealedAmount = TFHE.decrypt(bids[auctionId][msg.sender].encryptedAmount);
        
        // Verify bidder sent correct amount
        require(msg.value >= revealedAmount, "Insufficient payment");
        
        bids[auctionId][msg.sender].revealed = true;
        bids[auctionId][msg.sender].revealedAmount = revealedAmount;
    }
}
```

## Migration Steps

1. **Install FHEVM Dependencies**
   ```bash
   npm install fhevmjs
   ```

2. **Update Contract Imports**
   - Add TFHE library imports
   - Change `bytes` to `euint32` types
   - Replace comparison logic with TFHE operations

3. **Update Frontend**
   - Install and configure Relayer SDK
   - Implement encryption before sending bids
   - Handle reencryption keys

4. **Deploy to Fhenix**
   - Configure Fhenix network in Hardhat
   - Deploy contracts
   - Update frontend network configuration

5. **Test Thoroughly**
   - Test encrypted bid placement
   - Verify FHE comparisons work correctly
   - Test reveal and decryption

## Resources

- **[Zama Documentation](https://docs.zama.org/homepage/)** - Complete FHEVM documentation
- **[FHEVM Examples](https://docs.zama.org/)** - Code examples and tutorials
- **[Zama Developer Program](https://www.zama.ai/programs/developer-program)** - Join the developer program
- **[Zama Community](https://docs.zama.org/homepage/)** - Discord, Telegram, and forums

## Next Steps

1. Review the [Zama Quick Start Guide](https://docs.zama.org/)
2. Study the [Sealed-Bid Auction Tutorial](https://docs.zama.org/) (if available)
3. Set up Fhenix testnet access
4. Migrate contracts to use TFHE types
5. Update frontend with Relayer SDK
6. Deploy and test on Fhenix

---

**Note**: This guide is based on the Zama documentation structure. For the most up-to-date information, always refer to the [official Zama documentation](https://docs.zama.org/homepage/).

