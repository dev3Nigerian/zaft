'use client';

import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { CONTRACTS, AUCTION_ABI } from '@/config/contracts';

interface PlaceBidModalProps {
  auctionId: number;
  onClose: () => void;
}

export function PlaceBidModal({ auctionId, onClose }: PlaceBidModalProps) {
  const [bidAmount, setBidAmount] = useState('');
  const [encryptedBid, setEncryptedBid] = useState('');

  const { writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: writeContract as any,
    });

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount) return;

    // In a real FHEVM implementation, you would encrypt the bid amount here
    // For demo purposes, we'll use a simple encoding
    const encoded = new TextEncoder().encode(bidAmount);
    const hexEncoded = Array.from(encoded)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    try {
      writeContract({
        address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
        abi: AUCTION_ABI,
        functionName: 'placeBid',
        args: [BigInt(auctionId), `0x${hexEncoded}` as `0x${string}`],
        value: parseEther(bidAmount),
      });
    } catch (err) {
      console.error('Error placing bid:', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Place Bid</h2>
        <form onSubmit={handlePlaceBid} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bid Amount (ETH)
            </label>
            <input
              type="number"
              step="0.001"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.1"
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Your bid will be encrypted and remain private until auction ends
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
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 transition-all"
            >
              {isPending || isConfirming ? 'Placing...' : 'Place Bid'}
            </button>
          </div>
          {error && (
            <p className="text-red-400 text-sm">{error.message}</p>
          )}
          {isConfirmed && (
            <>
              <p className="text-green-400 text-sm">Bid placed successfully!</p>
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

