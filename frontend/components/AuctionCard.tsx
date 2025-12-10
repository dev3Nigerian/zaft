'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatDistanceToNow } from 'date-fns';
import { parseEther } from 'viem';
import { CONTRACTS, AUCTION_ABI } from '@/config/contracts';
import { PlaceBidModal } from './PlaceBidModal';
import { RevealBidModal } from './RevealBidModal';

interface AuctionCardProps {
  auctionId: number;
}

export function AuctionCard({ auctionId }: AuctionCardProps) {
  const { address } = useAccount();
  const [showBidModal, setShowBidModal] = useState(false);
  const [showRevealModal, setShowRevealModal] = useState(false);

  const { data: auction, isLoading } = useReadContract({
    address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
    abi: AUCTION_ABI,
    functionName: 'getAuction',
    args: [BigInt(auctionId)],
  });

  const { data: bid } = useReadContract({
    address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
    abi: AUCTION_ABI,
    functionName: 'getBid',
    args: [BigInt(auctionId), address!],
    query: { enabled: !!address && !!auction },
  });

  const { writeContract: endAuction, isPending: isEnding } = useWriteContract();
  const { data: endHash } = useWaitForTransactionReceipt({
    hash: endAuction as `0x${string}`,
  });

  if (isLoading || !auction) {
    return (
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  // Check if auction exists (seller is not zero address)
  if (auction.seller === '0x0000000000000000000000000000000000000000') {
    return null;
  }

  const isActive = !auction.ended && Date.now() / 1000 < Number(auction.endTime);
  const isEnded = auction.ended || Date.now() / 1000 >= Number(auction.endTime);
  const canReveal = isEnded && bid && bid.bidder !== '0x0000000000000000000000000000000000000000' && !bid.revealed;
  const canEnd = isEnded && !auction.ended && address === auction.seller;

  return (
    <>
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">Auction #{auctionId}</h3>
            <p className="text-sm text-gray-400">
              NFT: {auction.nftContract.slice(0, 6)}...{auction.nftContract.slice(-4)}
            </p>
            <p className="text-sm text-gray-400">Token ID: {auction.tokenId.toString()}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isActive
                ? 'bg-green-500/20 text-green-400'
                : 'bg-gray-500/20 text-gray-400'
            }`}
          >
            {isActive ? 'Active' : 'Ended'}
          </span>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Status:</span>
            <span className="text-white">
              {isActive
                ? `Ends ${formatDistanceToNow(new Date(Number(auction.endTime) * 1000), {
                    addSuffix: true,
                  })}`
                : 'Ended'}
            </span>
          </div>
          {auction.highestBidder !== '0x0000000000000000000000000000000000000000' && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Highest Bid:</span>
                <span className="text-white font-semibold">
                  {Number(auction.highestBid) / 1e18} ETH
                </span>
              </div>
              {auction.secondHighestBid > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Second Highest:</span>
                  <span className="text-white">
                    {Number(auction.secondHighestBid) / 1e18} ETH
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex gap-2">
          {isActive && (
            <>
              {bid && bid.bidder !== '0x0000000000000000000000000000000000000000' ? (
                <button
                  onClick={() => setShowRevealModal(true)}
                  className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                >
                  View Bid
                </button>
              ) : (
                <button
                  onClick={() => setShowBidModal(true)}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all"
                >
                  Place Bid
                </button>
              )}
            </>
          )}
          {canReveal && (
            <button
              onClick={() => setShowRevealModal(true)}
              className="flex-1 bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              Reveal Bid
            </button>
          )}
          {canEnd && (
            <button
              onClick={() => {
                endAuction({
                  address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
                  abi: AUCTION_ABI,
                  functionName: 'endAuction',
                  args: [BigInt(auctionId)],
                });
              }}
              disabled={isEnding}
              className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {isEnding ? 'Ending...' : 'End Auction'}
            </button>
          )}
        </div>
      </div>

      {showBidModal && (
        <PlaceBidModal
          auctionId={auctionId}
          onClose={() => setShowBidModal(false)}
        />
      )}
      {showRevealModal && (
        <RevealBidModal
          auctionId={auctionId}
          onClose={() => setShowRevealModal(false)}
        />
      )}
    </>
  );
}

