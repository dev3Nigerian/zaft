'use client';

import { WagmiProvider, createConfig, http } from 'wagmi';
import { sepolia, optimismSepolia } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createWeb3Modal } from '@web3modal/wagmi';
import { walletConnect, injected } from 'wagmi/connectors';

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '';

const metadata = {
  name: 'Blind NFT Auction',
  description: 'Privacy-preserving NFT auctions using Zama FHEVM',
  url: 'https://blind-nft-auction.vercel.app',
  icons: ['https://avatars.githubusercontent.com/u/12345678'],
};

const config = createConfig({
  chains: [sepolia, optimismSepolia],
  connectors: [
    walletConnect({ projectId, metadata }),
    injected({ shimDisconnect: true }),
  ],
  transports: {
    [sepolia.id]: http(),
    [optimismSepolia.id]: http(),
  },
});

createWeb3Modal({
  wagmiConfig: config,
  projectId,
  enableAnalytics: true,
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}

