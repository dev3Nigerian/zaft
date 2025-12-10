// Contract addresses - Update these after deployment
export const CONTRACTS = {
  AUCTION_ADDRESS: process.env.NEXT_PUBLIC_AUCTION_ADDRESS || '0x0000000000000000000000000000000000000000',
  NFT_ADDRESS: process.env.NEXT_PUBLIC_NFT_ADDRESS || '0x0000000000000000000000000000000000000000',
};

// ABI for BlindNFTAuction contract
export const AUCTION_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'nftContract', type: 'address' },
      { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
      { internalType: 'uint256', name: 'duration', type: 'uint256' },
    ],
    name: 'createAuction',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'auctionId', type: 'uint256' },
      { internalType: 'bytes', name: 'encryptedAmount', type: 'bytes' },
    ],
    name: 'placeBid',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'auctionId', type: 'uint256' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'revealBid',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'auctionId', type: 'uint256' }],
    name: 'endAuction',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'auctionId', type: 'uint256' }],
    name: 'getAuction',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'nftContract', type: 'address' },
          { internalType: 'uint256', name: 'tokenId', type: 'uint256' },
          { internalType: 'address', name: 'seller', type: 'address' },
          { internalType: 'uint256', name: 'startTime', type: 'uint256' },
          { internalType: 'uint256', name: 'endTime', type: 'uint256' },
          { internalType: 'bool', name: 'ended', type: 'bool' },
          { internalType: 'address', name: 'highestBidder', type: 'address' },
          { internalType: 'address', name: 'secondHighestBidder', type: 'address' },
          { internalType: 'uint256', name: 'highestBid', type: 'uint256' },
          { internalType: 'uint256', name: 'secondHighestBid', type: 'uint256' },
        ],
        internalType: 'struct BlindNFTAuction.Auction',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'auctionId', type: 'uint256' },
      { internalType: 'address', name: 'bidder', type: 'address' },
    ],
    name: 'getBid',
    outputs: [
      {
        components: [
          { internalType: 'bytes', name: 'encryptedAmount', type: 'bytes' },
          { internalType: 'address', name: 'bidder', type: 'address' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
          { internalType: 'bool', name: 'revealed', type: 'bool' },
          { internalType: 'uint256', name: 'revealedAmount', type: 'uint256' },
        ],
        internalType: 'struct BlindNFTAuction.EncryptedBid',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export { AUCTION_ABI as CONTRACTS_AUCTION_ABI };

