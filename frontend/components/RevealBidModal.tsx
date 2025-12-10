'use client';

import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { CONTRACTS, AUCTION_ABI } from '@/config/contracts';

interface RevealBidModalProps {
  auctionId: number;
  onClose: () => void;
}

export function RevealBidModal({ auctionId, onClose }: RevealBidModalProps) {
  const { address } = useAccount();
  const [revealAmount, setRevealAmount] = useState('');

  const { data: bid } = useReadContract({
    address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
    abi: AUCTION_ABI,
    functionName: 'getBid',
    args: [BigInt(auctionId), address!],
    query: { enabled: !!address },
  });

  const { writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: writeContract as any,
    });

  const handleRevealBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revealAmount) return;

    try {
      writeContract({
        address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
        abi: AUCTION_ABI,
        functionName: 'revealBid',
        args: [BigInt(auctionId), parseEther(revealAmount)],
      });
    } catch (err) {
      console.error('Error revealing bid:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Reveal Bid</h2>
        <form onSubmit={handleRevealBid} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Your Bid Amount (ETH)
            </label>
            <input
              type="number"
              step="0.001"
              value={revealAmount}
              onChange={(e) => setRevealAmount(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.1"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Reveal your encrypted bid amount. It must match your original bid.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || isConfirming}
              className="flex-1 bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 disabled:opacity-50 transition-colors"
            >
              {isPending || isConfirming ? 'Revealing...' : 'Reveal Bid'}
            </button>
          </div>
          {error && (
            <p className="text-red-400 text-sm">{error.message}</p>
          )}
          {isConfirmed && (
            <>
              <p className="text-green-400 text-sm">Bid revealed successfully!</p>
              <button
                onClick={onClose}
                className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
              >
                Close
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

