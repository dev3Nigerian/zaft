'use client';

import { useAccount } from 'wagmi';
import { ConnectButton } from '@web3modal/wagmi/react';
import { CreateAuction } from '@/components/CreateAuction';
import { AuctionList } from '@/components/AuctionList';
import { Header } from '@/components/Header';

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Blind NFT Auction
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Privacy-preserving auctions powered by Zama FHEVM
          </p>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </div>

        {isConnected ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <CreateAuction />
            </div>
            <div className="lg:col-span-2">
              <AuctionList />
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">
              Please connect your wallet to get started
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

