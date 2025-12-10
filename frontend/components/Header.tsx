'use client';

import { ConnectButton } from '@web3modal/wagmi/react';

export function Header() {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">🔒</span>
            </div>
            <h2 className="text-xl font-bold text-white">Blind NFT Auction</h2>
          </div>
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}

