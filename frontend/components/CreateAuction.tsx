'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { CONTRACTS, AUCTION_ABI } from '@/config/contracts';

export function CreateAuction() {
  const { address, isConnected } = useAccount();
  const [nftContract, setNftContract] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [duration, setDuration] = useState('3600'); // 1 hour default

  const { data: hash, writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const handleCreateAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !nftContract || !tokenId || !duration) return;

    try {
      writeContract({
        address: CONTRACTS.AUCTION_ADDRESS as `0x${string}`,
        abi: AUCTION_ABI,
        functionName: 'createAuction',
        args: [nftContract as `0x${string}`, BigInt(tokenId), BigInt(duration)],
      });
    } catch (err) {
      console.error('Error creating auction:', err);
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Connect wallet to create auction</p>
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
      <h2 className="text-2xl font-bold text-white mb-4">Create Auction</h2>
      <form onSubmit={handleCreateAuction} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            NFT Contract Address
          </label>
          <input
            type="text"
            value={nftContract}
            onChange={(e) => setNftContract(e.target.value)}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0x..."
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Token ID
          </label>
          <input
            type="number"
            value={tokenId}
            onChange={(e) => setTokenId(e.target.value)}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="1"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Duration (seconds)
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="3600"
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            {duration ? `${Number(duration) / 3600} hours` : ''}
          </p>
        </div>
        <button
          type="submit"
          disabled={isPending || isConfirming}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isPending || isConfirming
            ? 'Creating...'
            : isConfirmed
            ? 'Auction Created!'
            : 'Create Auction'}
        </button>
        {error && (
          <p className="text-red-400 text-sm">{error.message}</p>
        )}
        {isConfirmed && (
          <p className="text-green-400 text-sm">
            Auction created successfully! Transaction: {hash?.slice(0, 10)}...
          </p>
        )}
      </form>
    </div>
  );
}

