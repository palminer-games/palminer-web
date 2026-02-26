import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { bsc } from 'viem/chains';

export const config = getDefaultConfig({
  appName: 'Palminer Web',
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? '',
  chains: [bsc],
  ssr: false,
});

