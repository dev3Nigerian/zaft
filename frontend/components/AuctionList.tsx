'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatDistanceToNow } from 'date-fns';
import { CONTRACTS, AUCTION_ABI } from '@/config/contracts';
import { AuctionCard } from './AuctionCard';

export function AuctionList() {
  const { address } = useAccount();
  const [auctionIds, setAuctionIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // In a real app, you'd fetch auction IDs from events or a subgraph
  // For now, we'll use a simple counter approach
  useEffect(() => {
    // This would typically fetch from events or a backend
    // For demo purposes, we'll check auctions 0-9
    const ids = Array.from({ length: 10 }, (_, i) => i);
    setAuctionIds(ids);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Loading auctions...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4">Active Auctions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {auctionIds.map((id) => (
          <AuctionCard key={id} auctionId={id} />
        ))}
      </div>
      {auctionIds.length === 0 && (
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700 text-center">
          <p className="text-gray-400">No auctions found</p>
        </div>
      )}
    </div>
  );
}

